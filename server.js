const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');

loadEnvFile();

const express = require('express');
const multer = require('multer');
const { DataTypes, Op } = require('sequelize');
const {
  buildComparisonCorpus,
  compareProposal,
  getOriginalityThresholds,
  initializeSimilarityModel
} = require('./proposal-similarity');
const {
  sequelize, Student, Coordinator, Option, Department, Project, Supervisor, Proposal,
  OriginalityCheck, OriginalityMatch, OriginalityDecision,
  CompletedProjectSubmission, Message
} = require('./models');

const app = express();
const PORT = Number(process.env.PORT || 3000);
const SESSION_SECRET = process.env.SESSION_SECRET;
const SESSION_DURATION_SECONDS = 7 * 24 * 60 * 60;
const SESSION_DURATION_MS = SESSION_DURATION_SECONDS * 1000;
const ORIGINALITY_THRESHOLDS = getOriginalityThresholds();
const STUDENT_GENDER_OPTIONS = Object.freeze(['Female', 'Male', 'Other', 'Prefer not to say']);
const ACADEMIC_CATALOG = Object.freeze([
  {
    departmentCode: 'ICT',
    departmentName: 'Information and Communication Technology (ICT)',
    options: [
      { optionCode: 'IT', optionName: 'Information Technology (IT)' },
      { optionCode: 'ECOM', optionName: 'E-commerce' }
    ]
  },
  {
    departmentCode: 'CE',
    departmentName: 'Civil Engineering (CE)',
    options: [
      { optionCode: 'CT', optionName: 'Construction Technology' },
      { optionCode: 'HT', optionName: 'Highway Technology' },
      { optionCode: 'WST', optionName: 'Water and Sanitation Technology' }
    ]
  },
  {
    departmentCode: 'EEE',
    departmentName: 'Electrical and Electronics Engineering Department (EEE)',
    options: [
      { optionCode: 'ET', optionName: 'Electrical Technology' },
      { optionCode: 'EAT', optionName: 'Electrical Automation Technology' }
    ]
  },
  {
    departmentCode: 'AE',
    departmentName: 'Agricultural Engineering (AE)',
    options: [
      { optionCode: 'CP', optionName: 'Crop Production' },
      { optionCode: 'IDT', optionName: 'Irrigation and Drainage Technology' },
      { optionCode: 'FP', optionName: 'Food Processing' }
    ]
  },
  {
    departmentCode: 'HM',
    departmentName: 'Hospitality Management (HM)',
    options: [
      { optionCode: 'CA', optionName: 'Culinary Arts' },
      { optionCode: 'FB', optionName: 'Food and Beverage' },
      { optionCode: 'RD', optionName: 'Room Division' }
    ]
  }
]);
const PROFILE_IMAGE_DIRECTORY = path.join(__dirname, 'uploads', 'profiles');
const PROFILE_IMAGE_EXTENSIONS = Object.freeze({
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp'
});
const profileImageUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024, files: 1 },
  fileFilter(req, file, callback) {
    if (!Object.prototype.hasOwnProperty.call(PROFILE_IMAGE_EXTENSIONS, file.mimetype)) {
      const error = new Error('Only JPEG, PNG, and WebP profile images are supported.');
      error.code = 'PROFILE_IMAGE_TYPE';
      return callback(error);
    }
    callback(null, true);
  }
});

if (!SESSION_SECRET || SESSION_SECRET.length < 32) {
  throw new Error('SESSION_SECRET must be set to at least 32 characters.');
}

async function migrateProfileImageColumn(expectedTableName, label) {
  const queryInterface = sequelize.getQueryInterface();
  const tables = (await queryInterface.showAllTables()).map(String);
  const tableName = tables.find((name) => name.toLowerCase() === expectedTableName);
  if (!tableName) throw new Error(`${label} table is missing after schema synchronization.`);

  const columns = await queryInterface.describeTable(tableName);
  if (!columns.profileImage) {
    await queryInterface.addColumn(tableName, 'profileImage', {
      type: DataTypes.STRING(255),
      allowNull: true
    });
  }
}

async function migrateStudentProfileImageSchema() {
  return migrateProfileImageColumn('student', 'Student');
}

async function migrateSupervisorProfileImageSchema() {
  return migrateProfileImageColumn('supervisor', 'Supervisor');
}

async function migrateStudentDepartmentSchema() {
  const queryInterface = sequelize.getQueryInterface();
  const tables = (await queryInterface.showAllTables()).map(String);
  const tableName = tables.find((name) => name.toLowerCase() === 'student');
  if (!tableName) throw new Error('Student table is missing after schema synchronization.');

  const columns = await queryInterface.describeTable(tableName);
  if (!columns.departmentCode) {
    await queryInterface.addColumn(tableName, 'departmentCode', {
      type: DataTypes.STRING(30),
      allowNull: true
    });
  }

  for (const department of ACADEMIC_CATALOG) {
    for (const option of department.options) {
      await Student.update(
        { departmentCode: department.departmentCode },
        { where: { optionCode: option.optionCode, departmentCode: null } }
      );
    }
  }
}

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(express.urlencoded({ extended: false, limit: '50kb' }));
app.use((req, res, next) => {
  if (!req.body) req.body = {};
  next();
});
app.get('/favicon.ico', (req, res) => res.sendFile(path.join(__dirname, 'public', 'rp-fyp-portal-logo.png')));
app.use(express.static(path.join(__dirname, 'public')));
app.use(async (req, res, next) => {
  res.set('X-Content-Type-Options', 'nosniff');
  res.set('X-Frame-Options', 'DENY');
  res.set('Referrer-Policy', 'same-origin');
  res.locals.user = null;
  res.locals.notice = typeof req.query.notice === 'string' ? req.query.notice : '';
  req.user = readSession(req);
  let sessionRefreshed = false;
  if (req.user && (req.user.role === 'student' || req.user.role === 'supervisor') && typeof req.user.hasProfileImage !== 'boolean') {
    try {
      const Model = req.user.role === 'student' ? Student : Supervisor;
      const account = await Model.findByPk(req.user.id, { attributes: ['profileImage'] });
      if (account) {
        req.user.hasProfileImage = Boolean(account.profileImage);
        setSession(res, req.user);
        sessionRefreshed = true;
      } else {
        clearSession(res);
        req.user = null;
      }
    } catch (error) {
      return next(error);
    }
  }
  if (req.user && !sessionRefreshed && req.path !== '/logout' &&
      (!Number.isFinite(req.user.expiresAt) || req.user.expiresAt - Date.now() < SESSION_DURATION_MS / 2)) {
    setSession(res, req.user);
  }
  res.locals.user = req.user;
  res.locals.notice = typeof req.query.notice === 'string' ? req.query.notice : '';
  next();
});

function loadEnvFile() {
  const envPath = path.join(__dirname, '.env');
  if (!fs.existsSync(envPath)) return;
  for (const line of fs.readFileSync(envPath, 'utf8').split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const separator = trimmed.indexOf('=');
    if (separator < 1) continue;
    const key = trimmed.slice(0, separator).trim();
    let value = trimmed.slice(separator + 1).trim();
    if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
      value = value.slice(1, -1);
    }
    if (!process.env[key]) process.env[key] = value;
  }
}

function signSession(session) {
  const payload = Buffer.from(JSON.stringify({ ...session, expiresAt: Date.now() + SESSION_DURATION_MS }))
    .toString('base64url');
  const signature = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('base64url');
  return `${payload}.${signature}`;
}

function readSession(req) {
  const cookie = (req.headers.cookie || '').split('; ').find((part) => part.startsWith('fyp_session='));
  if (!cookie) return null;
  let token;
  try {
    token = decodeURIComponent(cookie.slice('fyp_session='.length));
  } catch {
    return null;
  }
  const separator = token.lastIndexOf('.');
  if (separator < 1) return null;
  const payload = token.slice(0, separator);
  const signature = token.slice(separator + 1);
  const expected = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest();
  let actual;
  try {
    actual = Buffer.from(signature, 'base64url');
  } catch {
    return null;
  }
  if (actual.length !== expected.length || !crypto.timingSafeEqual(actual, expected)) return null;
  try {
    const session = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    return session.expiresAt > Date.now() ? session : null;
  } catch {
    return null;
  }
}

function setSession(res, user) {
  const secure = process.env.NODE_ENV === 'production' ? '; Secure' : '';
  res.set('Set-Cookie', `fyp_session=${encodeURIComponent(signSession(user))}; HttpOnly; SameSite=Lax; Path=/; Max-Age=${SESSION_DURATION_SECONDS}${secure}`);
}

function clearSession(res) {
  res.set('Set-Cookie', 'fyp_session=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0');
}

function requireRole(...roles) {
  return (req, res, next) => {
    const loginPath = roles.includes('coordinator')
      ? '/coordinator/login'
      : roles.includes('supervisor') && !roles.includes('student')
        ? '/supervisor/login'
        : '/login';
    if (!req.user || !roles.includes(req.user.role)) return res.redirect(loginPath);
    next();
  };
}

function hashPassword(password) {
  const salt = crypto.randomBytes(16);
  const hash = crypto.scryptSync(password, salt, 64);
  return `${salt.toString('hex')}:${hash.toString('hex')}`;
}

function verifyPassword(password, storedHash) {
  const [saltHex, hashHex] = String(storedHash || '').split(':');
  if (!saltHex || !hashHex || saltHex.length % 2 || hashHex.length % 2) return false;
  try {
    const salt = Buffer.from(saltHex, 'hex');
    const expected = Buffer.from(hashHex, 'hex');
    if (!salt.length || !expected.length) return false;
    const actual = crypto.scryptSync(password, salt, expected.length);
    return expected.length === actual.length && crypto.timingSafeEqual(expected, actual);
  } catch {
    return false;
  }
}

function redirectWithNotice(res, pathName, message) {
  return res.redirect(`${pathName}?notice=${encodeURIComponent(message)}`);
}

app.get('/', async (req, res, next) => {
  try {
    if (req.user) return res.redirect(req.user.role === 'student' ? '/dashboard' : `/${req.user.role}`);
    const projectCount = await Project.count();
    res.render('home', { projectCount });
  } catch (error) {
    next(error);
  }
});

app.get('/register', async (req, res, next) => {
  try {
    res.render('register', {
      departments: ACADEMIC_CATALOG,
      genders: STUDENT_GENDER_OPTIONS
    });
  } catch (error) {
    next(error);
  }
});

function handleProfileImageUpload(redirectPath) {
  return (req, res, next) => {
    profileImageUpload.single('profileImage')(req, res, (error) => {
      if (!error) return next();
      if (error instanceof multer.MulterError && error.code === 'LIMIT_FILE_SIZE') {
        return redirectWithNotice(res, redirectPath, 'Profile image must be 5 MB or smaller.');
      }
      if (error.code === 'PROFILE_IMAGE_TYPE') {
        return redirectWithNotice(res, redirectPath, error.message);
      }
      if (error instanceof multer.MulterError && error.code === 'LIMIT_UNEXPECTED_FILE') {
        return redirectWithNotice(res, redirectPath, 'Upload one profile image only.');
      }
      next(error);
    });
  };
}

function getProfileImageExtension(file) {
  const { buffer, mimetype } = file;
  let detectedExtension = null;
  if (buffer.length >= 8 && buffer.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))) {
    detectedExtension = '.png';
  } else if (buffer.length >= 3 && buffer[0] === 255 && buffer[1] === 216 && buffer[2] === 255) {
    detectedExtension = '.jpg';
  } else if (buffer.length >= 12 &&
      buffer.toString('ascii', 0, 4) === 'RIFF' &&
      buffer.toString('ascii', 8, 12) === 'WEBP') {
    detectedExtension = '.webp';
  }
  return detectedExtension === PROFILE_IMAGE_EXTENSIONS[mimetype] ? detectedExtension : null;
}

async function removeProfileImage(filePath) {
  try {
    await fs.promises.unlink(filePath);
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
  }
}

async function saveUploadedProfileImage(file, extension) {
  const fileName = `${crypto.randomBytes(16).toString('hex')}${extension}`;
  await fs.promises.mkdir(PROFILE_IMAGE_DIRECTORY, { recursive: true });
  const filePath = path.join(PROFILE_IMAGE_DIRECTORY, fileName);
  await fs.promises.writeFile(filePath, file.buffer, { flag: 'wx' });
  return { fileName, filePath };
}

async function sendUserProfileImage(Model, id, roleLabel, res, next) {
  try {
    const account = await Model.findByPk(id, { attributes: ['profileImage'] });
    if (!account || !account.profileImage) return res.sendStatus(404);
    if (!/^[a-f0-9]{32}\.(?:jpg|png|webp)$/.test(account.profileImage)) {
      return next(new Error(`Stored ${roleLabel} profile image reference is invalid.`));
    }

    const mimeType = Object.entries(PROFILE_IMAGE_EXTENSIONS)
      .find(([, extension]) => extension === path.extname(account.profileImage))[0];
    res.set('Cache-Control', 'private, no-store');
    res.type(mimeType);
    res.sendFile(path.join(PROFILE_IMAGE_DIRECTORY, account.profileImage), (error) => {
      if (!error) return;
      if (error.code === 'ENOENT') return res.sendStatus(404);
      next(error);
    });
  } catch (error) {
    next(error);
  }
}

app.post('/register', handleProfileImageUpload('/register'), async (req, res, next) => {
  let uploadedImagePath = null;
  try {
  const {
      studentRegNumber, studentFirstName, studentLastName, studentGender,
      studentEmail, studentPhoneNumber, password, confirmPassword, departmentCode, optionCode
    } = req.body || {};
    if ([studentRegNumber, studentFirstName, studentLastName, studentGender, studentEmail, studentPhoneNumber, password, confirmPassword, departmentCode, optionCode]
      .some((value) => typeof value !== 'string' || !value.trim())) {
      return redirectWithNotice(res, '/register', 'Complete all required fields.');
    }
    if (studentRegNumber.trim().length > 30 || studentFirstName.trim().length > 80 ||
        studentLastName.trim().length > 80 || studentEmail.trim().length > 190 ||
        studentPhoneNumber.trim().length > 30 || departmentCode.trim().length > 30 ||
        optionCode.trim().length > 30 || !/^[^\s@]+@[^\s@]+$/.test(studentEmail.trim())) {
      return redirectWithNotice(res, '/register', 'Check the length and format of your registration details.');
    }
    if (!STUDENT_GENDER_OPTIONS.includes(studentGender)) {
      return redirectWithNotice(res, '/register', 'Select a valid gender option.');
    }
    if (password.length < 8) return redirectWithNotice(res, '/register', 'Password must be at least 8 characters.');
    if (password !== confirmPassword) {
      return redirectWithNotice(res, '/register', 'Password and confirmation do not match.');
    }
    const profileImageExtension = req.file ? getProfileImageExtension(req.file) : null;
    if (req.file && !profileImageExtension) {
      return redirectWithNotice(res, '/register', 'The uploaded file is not a valid JPEG, PNG, or WebP image.');
    }
    const department = ACADEMIC_CATALOG.find((item) => item.departmentCode === departmentCode.trim());
    const option = department && department.options.find((item) => item.optionCode === optionCode.trim());
    if (!department || !option) {
      return redirectWithNotice(res, '/register', 'Select a valid department and program.');
    }
    await Option.findOrCreate({
      where: { optionCode: option.optionCode },
      defaults: { optionName: option.optionName }
    });
    let profileImage = null;
    if (req.file && profileImageExtension) {
      const saved = await saveUploadedProfileImage(req.file, profileImageExtension);
      profileImage = saved.fileName;
      uploadedImagePath = saved.filePath;
    }
    const student = await Student.create({
      studentRegNumber: studentRegNumber.trim(),
      studentFirstName: studentFirstName.trim(),
      studentLastName: studentLastName.trim(),
      studentGender: studentGender.trim(),
      studentEmail: studentEmail.trim().toLowerCase(),
      studentPhoneNumber: studentPhoneNumber.trim(),
      passwordHash: hashPassword(password),
      profileImage,
      departmentCode: department.departmentCode,
      optionCode: option.optionCode
    });
    setSession(res, {
      role: 'student',
      id: student.studentRegNumber,
      name: student.studentFirstName,
      hasProfileImage: Boolean(student.profileImage)
    });
    res.redirect('/dashboard');
  } catch (error) {
    if (uploadedImagePath) {
      try {
        await removeProfileImage(uploadedImagePath);
      } catch (cleanupError) {
        console.error('Unable to remove an unclaimed profile image:', cleanupError);
        return next(cleanupError);
      }
    }
    if (error.name === 'SequelizeUniqueConstraintError') {
      return redirectWithNotice(res, '/register', 'That registration number, email, or phone number is already registered.');
    }
    next(error);
  }
});

app.get('/login', (req, res) => res.render('login'));
app.post('/login', async (req, res, next) => {
  try {
    const regNumber = String(req.body.studentRegNumber || '').trim();
    const student = await Student.unscoped().findByPk(regNumber);
    if (!student || !verifyPassword(String(req.body.password || ''), student.passwordHash)) {
      return redirectWithNotice(res, '/login', 'Registration number or password is incorrect.');
    }
    setSession(res, {
      role: 'student',
      id: student.studentRegNumber,
      name: student.studentFirstName,
      hasProfileImage: Boolean(student.profileImage)
    });
    res.redirect('/dashboard');
  } catch (error) {
    next(error);
  }
});

app.post('/logout', (req, res) => {
  clearSession(res);
  res.redirect('/');
});

app.get('/profile-image', requireRole('student'), (req, res, next) => (
  sendUserProfileImage(Student, req.user.id, 'student', res, next)
));

app.get('/profile', requireRole('student'), async (req, res, next) => {
  try {
    const student = await Student.findByPk(req.user.id);
    if (!student) {
      clearSession(res);
      return res.redirect('/login');
    }
    res.render('profile', { student, departments: ACADEMIC_CATALOG, genders: STUDENT_GENDER_OPTIONS });
  } catch (error) {
    next(error);
  }
});

app.post('/profile', requireRole('student'), handleProfileImageUpload('/profile'), async (req, res, next) => {
  let uploadedImagePath = null;
  try {
    const student = await Student.findByPk(req.user.id);
    if (!student) {
      clearSession(res);
      return res.redirect('/login');
    }

    const firstName = String(req.body.studentFirstName || '').trim();
    const lastName = String(req.body.studentLastName || '').trim();
    const gender = String(req.body.studentGender || '').trim();
    const email = String(req.body.studentEmail || '').trim().toLowerCase();
    const phoneNumber = String(req.body.studentPhoneNumber || '').trim();
    const departmentCode = String(req.body.departmentCode || '').trim();
    const optionCode = String(req.body.optionCode || '').trim();
    if (!firstName || !lastName || !gender || !email || !phoneNumber || !departmentCode || !optionCode) {
      return redirectWithNotice(res, '/profile', 'Complete all required profile fields.');
    }
    if (firstName.length > 80 || lastName.length > 80 || email.length > 190 ||
        phoneNumber.length > 30 || departmentCode.length > 30 || optionCode.length > 30 ||
        !/^[^\s@]+@[^\s@]+$/.test(email)) {
      return redirectWithNotice(res, '/profile', 'Check the length and format of your profile information.');
    }
    if (!STUDENT_GENDER_OPTIONS.includes(gender)) {
      return redirectWithNotice(res, '/profile', 'Select a valid gender option.');
    }
    const department = ACADEMIC_CATALOG.find((item) => item.departmentCode === departmentCode);
    const option = department && department.options.find((item) => item.optionCode === optionCode);
    if (!department || !option) {
      return redirectWithNotice(res, '/profile', 'Select a valid department and program.');
    }
    await Option.findOrCreate({
      where: { optionCode: option.optionCode },
      defaults: { optionName: option.optionName }
    });

    const profileImageExtension = req.file ? getProfileImageExtension(req.file) : null;
    if (req.file && !profileImageExtension) {
      return redirectWithNotice(res, '/profile', 'The uploaded file is not a valid JPEG, PNG, or WebP image.');
    }

    let profileImage = student.profileImage;
    if (req.file && profileImageExtension) {
      const saved = await saveUploadedProfileImage(req.file, profileImageExtension);
      profileImage = saved.fileName;
      uploadedImagePath = saved.filePath;
    }

    const previousProfileImage = student.profileImage;
    await student.update({
      studentFirstName: firstName,
      studentLastName: lastName,
      studentGender: gender,
      studentEmail: email,
      studentPhoneNumber: phoneNumber,
      departmentCode: department.departmentCode,
      optionCode: option.optionCode,
      profileImage
    });
    setSession(res, {
      role: 'student',
      id: student.studentRegNumber,
      name: student.studentFirstName,
      hasProfileImage: Boolean(student.profileImage)
    });

    if (previousProfileImage && previousProfileImage !== profileImage &&
        /^[a-f0-9]{32}\.(?:jpg|png|webp)$/.test(previousProfileImage)) {
      try {
        await removeProfileImage(path.join(PROFILE_IMAGE_DIRECTORY, previousProfileImage));
      } catch (cleanupError) {
        console.error('Unable to remove the replaced student profile image:', cleanupError);
        return redirectWithNotice(res, '/profile', 'Profile saved, but the previous image could not be removed.');
      }
    }
    redirectWithNotice(res, '/profile', 'Profile updated successfully.');
  } catch (error) {
    if (uploadedImagePath) {
      try {
        await removeProfileImage(uploadedImagePath);
      } catch (cleanupError) {
        console.error('Unable to remove an unclaimed profile image:', cleanupError);
        return next(cleanupError);
      }
    }
    if (error.name === 'SequelizeUniqueConstraintError') {
      return redirectWithNotice(res, '/profile', 'That email or phone number is already registered.');
    }
    next(error);
  }
});

app.get('/dashboard', requireRole('student'), async (req, res, next) => {
  try {
    const [student, proposals, completedProjects] = await Promise.all([
      Student.findByPk(req.user.id, { include: Option }),
      Proposal.findAll({
        where: { studentRegNumber: req.user.id },
        include: [Supervisor],
        order: [['createdAt', 'DESC']]
      }),
      CompletedProjectSubmission.findAll({
        where: { studentRegNumber: req.user.id },
        order: [['updatedAt', 'DESC']]
      })
    ]);
    if (!student) {
      clearSession(res);
      return res.redirect('/login');
    }
    const proposalIds = proposals.map((proposal) => proposal.proposalId);
    const checks = proposalIds.length
      ? await OriginalityCheck.findAll({
        where: { proposalId: { [Op.in]: proposalIds } },
        include: [OriginalityMatch],
        order: [['createdAt', 'DESC'], ['checkId', 'DESC']]
      })
      : [];
    const originalityChecks = new Map();
    for (const check of checks) {
      if (!originalityChecks.has(check.proposalId)) originalityChecks.set(check.proposalId, check);
    }
    res.render('dashboard', { student, proposals, completedProjects, originalityChecks });
  } catch (error) {
    next(error);
  }
});

app.get('/proposals/:id/completion', requireRole('student'), async (req, res, next) => {
  try {
    const proposal = await Proposal.findOne({
      where: { proposalId: req.params.id, studentRegNumber: req.user.id, status: 'Approved' }
    });
    if (!proposal) return res.status(404).render('not-found');

    const completedProject = await CompletedProjectSubmission.findOne({
      where: { proposalId: proposal.proposalId }
    });
    if (completedProject && completedProject.status !== 'Rejected') {
      return redirectWithNotice(res, '/dashboard', 'This completed project has already been submitted for review.');
    }
    res.render('completed-project-form', { proposal, completedProject });
  } catch (error) {
    next(error);
  }
});

app.post('/proposals/:id/completion', requireRole('student'), async (req, res, next) => {
  try {
    const proposal = await Proposal.findOne({
      where: { proposalId: req.params.id, studentRegNumber: req.user.id, status: 'Approved' }
    });
    if (!proposal) return res.status(404).render('not-found');

    const fields = {
      projectCode: String(req.body.projectCode || '').trim(),
      projectName: String(req.body.projectName || '').trim(),
      projectProblems: String(req.body.projectProblems || '').trim(),
      projectSolutions: String(req.body.projectSolutions || '').trim(),
      projectAbstract: String(req.body.projectAbstract || '').trim(),
      projectDissertation: safeHttpUrl(req.body.projectDissertation),
      projectSourceCodes: safeHttpUrl(req.body.projectSourceCodes)
    };
    if (!fields.projectCode || !fields.projectName || !fields.projectProblems || !fields.projectSolutions || !fields.projectAbstract) {
      return redirectWithNotice(res, `/proposals/${proposal.proposalId}/completion`, 'Complete all required completed-project fields.');
    }
    if (fields.projectCode.length > 30 || fields.projectName.length > 180) {
      return redirectWithNotice(res, `/proposals/${proposal.proposalId}/completion`, 'Project code must be 30 characters or fewer and project name 180 characters or fewer.');
    }
    if ((String(req.body.projectDissertation || '').trim() && !fields.projectDissertation) ||
        (String(req.body.projectSourceCodes || '').trim() && !fields.projectSourceCodes)) {
      return redirectWithNotice(res, `/proposals/${proposal.proposalId}/completion`, 'Dissertation and source-code links must use http or https URLs.');
    }

    const existing = await CompletedProjectSubmission.findOne({
      where: { proposalId: proposal.proposalId }
    });
    if (existing && existing.status !== 'Rejected') {
      return redirectWithNotice(res, '/dashboard', 'This completed project has already been submitted for review.');
    }
    const submissionFields = {
      ...fields,
      status: 'Under review',
      proposalId: proposal.proposalId,
      studentRegNumber: req.user.id,
      optionCode: proposal.optionCode
    };
    if (existing) {
      await existing.update(submissionFields);
    } else {
      await CompletedProjectSubmission.create(submissionFields);
    }
    redirectWithNotice(res, '/dashboard', 'Completed project submitted to your supervisor for review.');
  } catch (error) {
    if (error.name === 'SequelizeUniqueConstraintError') {
      return redirectWithNotice(res, `/proposals/${req.params.id}/completion`, 'That project code is already in use. Choose a different code.');
    }
    next(error);
  }
});

app.get('/projects', async (req, res, next) => {
  try {
    const search = String(req.query.q || '').trim();
    const optionCode = String(req.query.option || '').trim();
    const where = {};
    if (search) {
      where[Op.or] = [
        { projectName: { [Op.like]: `%${search}%` } },
        { projectProblems: { [Op.like]: `%${search}%` } },
        { projectSolutions: { [Op.like]: `%${search}%` } },
        { projectAbstract: { [Op.like]: `%${search}%` } }
      ];
    }
    if (optionCode) where.optionCode = optionCode;
    const [projects, options] = await Promise.all([
      Project.findAll({ where, include: [Option], order: [['projectName', 'ASC']] }),
      Option.findAll({ order: [['optionName', 'ASC']] })
    ]);
    res.render('projects', { projects, options, search, optionCode });
  } catch (error) {
    next(error);
  }
});

app.get('/proposals/new', requireRole('student'), (req, res) => res.render('proposal-form', { proposal: null }));
app.post('/proposals', requireRole('student'), async (req, res, next) => {
  try {
    const fields = proposalFields(req.body);
    if (!fields) return redirectWithNotice(res, '/proposals/new', 'Complete all proposal fields.');
    if (fields.title.length > 180) {
      return redirectWithNotice(res, '/proposals/new', 'Project title must be 180 characters or fewer.');
    }
    const student = await Student.findByPk(req.user.id);
    if (!student) return redirectWithNotice(res, '/login', 'Your student account could not be found. Please sign in again.');

    const comparison = await compareAgainstExistingProjects(fields);
    const transaction = await sequelize.transaction();
    try {
      const proposal = await Proposal.create({
        ...fields,
        studentRegNumber: req.user.id,
        optionCode: student.optionCode
      }, { transaction });
      await saveOriginalityCheck(proposal, fields, comparison, transaction);
      await transaction.commit();
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
    redirectWithNotice(res, '/dashboard', originalitySubmissionNotice(comparison));
  } catch (error) {
    next(error);
  }
});

app.get('/proposals/:id/edit', requireRole('student'), async (req, res, next) => {
  try {
    const proposal = await Proposal.findOne({ where: { proposalId: req.params.id, studentRegNumber: req.user.id } });
    if (!proposal || proposal.status === 'Approved') return res.status(404).render('not-found');
    res.render('proposal-form', { proposal });
  } catch (error) {
    next(error);
  }
});

app.post('/proposals/:id/update', requireRole('student'), async (req, res, next) => {
  try {
    const proposal = await Proposal.findOne({ where: { proposalId: req.params.id, studentRegNumber: req.user.id } });
    if (!proposal || proposal.status === 'Approved') return res.status(404).render('not-found');
    const fields = proposalFields(req.body);
    if (!fields) return redirectWithNotice(res, `/proposals/${proposal.proposalId}/edit`, 'Complete all proposal fields.');
    if (fields.title.length > 180) {
      return redirectWithNotice(res, `/proposals/${proposal.proposalId}/edit`, 'Project title must be 180 characters or fewer.');
    }
    const comparison = await compareAgainstExistingProjects(fields, proposal.proposalId);
    const transaction = await sequelize.transaction();
    try {
      await OriginalityCheck.update(
        { reviewStatus: 'Superseded' },
        { where: { proposalId: proposal.proposalId, reviewStatus: 'Pending' }, transaction }
      );
      const status = proposal.status === 'Rejected'
        ? (proposal.supervisorEmail ? 'Under review' : 'Submitted')
        : proposal.status;
      await proposal.update({ ...fields, status }, { transaction });
      await saveOriginalityCheck(proposal, fields, comparison, transaction);
      await transaction.commit();
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
    redirectWithNotice(res, '/dashboard', `Proposal updated. ${originalitySubmissionNotice(comparison)}`);
  } catch (error) {
    next(error);
  }
});

app.post('/proposals/:id/delete', requireRole('student'), async (req, res, next) => {
  try {
    const proposal = await Proposal.findOne({ where: { proposalId: req.params.id, studentRegNumber: req.user.id } });
    if (!proposal || proposal.status === 'Approved') return res.status(404).render('not-found');
    await proposal.destroy();
    redirectWithNotice(res, '/dashboard', 'Proposal deleted.');
  } catch (error) {
    next(error);
  }
});

function proposalFields(body) {
  const fields = {
    title: String(body.title || '').trim(),
    problem: String(body.problem || '').trim(),
    solution: String(body.solution || '').trim(),
    abstract: String(body.abstract || '').trim()
  };
  return Object.values(fields).every(Boolean) ? fields : null;
}

async function compareAgainstExistingProjects(candidate, excludedProposalId) {
  const proposalWhere = excludedProposalId ? { proposalId: { [Op.ne]: excludedProposalId } } : {};
  const [proposals, projects, completedSubmissions] = await Promise.all([
    Proposal.findAll({
      where: proposalWhere,
      attributes: ['proposalId', 'title', 'problem', 'solution', 'abstract']
    }),
    Project.findAll({
      attributes: ['projectCode', 'projectName', 'projectProblems', 'projectSolutions', 'projectAbstract']
    }),
    CompletedProjectSubmission.findAll({
      attributes: ['submissionId', 'projectCode', 'projectName', 'projectProblems', 'projectSolutions', 'projectAbstract']
    })
  ]);
  return compareProposal(candidate, buildComparisonCorpus(proposals, projects, completedSubmissions, excludedProposalId), {
    thresholds: ORIGINALITY_THRESHOLDS,
    limit: 5
  });
}

async function saveOriginalityCheck(proposal, candidate, comparison, transaction) {
  const best = comparison.bestMatch;
  const fieldScores = best ? best.fieldScores : { title: 0, problem: 0, solution: 0, abstract: 0 };
  const check = await OriginalityCheck.create({
    proposalId: proposal.proposalId,
    candidateTitle: candidate.title,
    candidateProblem: candidate.problem,
    candidateSolution: candidate.solution,
    candidateAbstract: candidate.abstract,
    titleSimilarity: fieldScores.title,
    problemSimilarity: fieldScores.problem,
    solutionSimilarity: fieldScores.solution,
    abstractSimilarity: fieldScores.abstract,
    overallSimilarity: comparison.overallScore,
    similarityBand: comparison.band,
    reviewStatus: comparison.reviewStatus,
    checkedAt: new Date()
  }, { transaction });

  for (const [index, match] of comparison.matches.entries()) {
    await OriginalityMatch.create({
      checkId: check.checkId,
      rank: index + 1,
      sourceType: match.sourceType,
      matchedProposalId: match.matchedProposalId,
      matchedProjectCode: match.matchedProjectCode,
      matchedSubmissionId: match.matchedSubmissionId,
      matchedTitle: match.title,
      matchedProblem: match.problem,
      matchedSolution: match.solution,
      matchedAbstract: match.abstract,
      titleSimilarity: match.fieldScores.title,
      problemSimilarity: match.fieldScores.problem,
      solutionSimilarity: match.fieldScores.solution,
      abstractSimilarity: match.fieldScores.abstract,
      overallSimilarity: match.overallScore
    }, { transaction });
  }
}

function originalitySubmissionNotice(comparison) {
  const score = `${comparison.overallScore.toFixed(2)}%`;
  if (comparison.reviewStatus === 'Pending') {
    return `Proposal saved. A similar project was found (${score}). The assigned supervisor must review the match before approving or rejecting the proposal.`;
  }
  return `Proposal saved. Highest semantic similarity: ${score}; no institutional originality review is required.`;
}

async function hasPendingOriginalityReview(proposalId) {
  const latestCheck = await OriginalityCheck.findOne({
    where: { proposalId },
    order: [['createdAt', 'DESC'], ['checkId', 'DESC']]
  });
  return Boolean(latestCheck && latestCheck.reviewStatus === 'Pending');
}

app.get('/proposals/:id', requireRole('student', 'supervisor', 'coordinator'), async (req, res, next) => {
  try {
    const proposal = await Proposal.findByPk(req.params.id, { include: [Student, Supervisor] });
    if (!proposal) return res.status(404).render('not-found');
    const allowed = req.user.role === 'coordinator' || (req.user.role === 'student'
      ? proposal.studentRegNumber === req.user.id
      : proposal.supervisorEmail === req.user.id);
    if (!allowed) return res.status(403).render('not-found');
    const messages = await Message.findAll({ where: { proposalId: proposal.proposalId }, order: [['createdAt', 'ASC']] });
    res.render('proposal-detail', { proposal, messages });
  } catch (error) {
    next(error);
  }
});

app.post('/proposals/:id/messages', requireRole('student', 'supervisor'), async (req, res, next) => {
  try {
    const proposal = await Proposal.findByPk(req.params.id);
    if (!proposal) return res.status(404).render('not-found');
    const allowed = req.user.role === 'student'
      ? proposal.studentRegNumber === req.user.id
      : proposal.supervisorEmail === req.user.id;
    const body = String(req.body.body || '').trim();
    if (!allowed) return res.status(403).render('not-found');
    if (!body) return redirectWithNotice(res, `/proposals/${proposal.proposalId}`, 'Message cannot be empty.');
    if (body.length > 5000) return redirectWithNotice(res, `/proposals/${proposal.proposalId}`, 'Message must be 5,000 characters or fewer.');
    await Message.create({
      proposalId: proposal.proposalId,
      body,
      senderRole: req.user.role,
      senderId: req.user.id
    });
    res.redirect(`/proposals/${proposal.proposalId}`);
  } catch (error) {
    next(error);
  }
});

app.get('/coordinator/login', (req, res) => res.render('coordinator-login'));
app.post('/coordinator/login', async (req, res, next) => {
  try {
    const email = String(req.body.email || '').trim().toLowerCase();
    const coordinator = await Coordinator.unscoped().findByPk(email);
    if (!coordinator || !verifyPassword(String(req.body.password || ''), coordinator.passwordHash)) {
      return redirectWithNotice(res, '/coordinator/login', 'Email or password is incorrect.');
    }
    setSession(res, {
      role: 'coordinator',
      id: coordinator.coordinatorEmail,
      name: coordinator.coordinatorFirstName
    });
    res.redirect('/coordinator');
  } catch (error) {
    next(error);
  }
});

app.get('/coordinator', requireRole('coordinator'), async (req, res, next) => {
  try {
    const [proposals, supervisors, projects, options, completedSubmissions, originalityHistory] = await Promise.all([
      Proposal.findAll({ include: [Student, Supervisor], order: [['createdAt', 'DESC']] }),
      Supervisor.findAll({ order: [['supervisorFirstName', 'ASC']] }),
      Project.findAll({ include: [Option], order: [['projectName', 'ASC']] }),
      Option.findAll({ order: [['optionName', 'ASC']] }),
      CompletedProjectSubmission.findAll({
        where: { status: 'Approved' },
        include: [Student, Proposal, Option],
        order: [['updatedAt', 'DESC']]
      }),
      OriginalityCheck.findAll({
        where: { reviewStatus: { [Op.in]: ['Cleared', 'Rejected'] } },
        include: [{ model: Proposal, include: [Student] }, OriginalityDecision],
        order: [['updatedAt', 'DESC'], ['checkId', 'DESC']],
        limit: 20
      })
    ]);
    res.render('coordinator', {
      proposals, supervisors, projects, options, completedSubmissions,
      originalityHistory
    });
  } catch (error) {
    next(error);
  }
});

app.post('/supervisor/proposals/:id/originality/:checkId/review', requireRole('supervisor'), async (req, res, next) => {
  const decision = String(req.body.decision || '');
  const comments = String(req.body.comments || '').trim();
  if (!['Cleared as original', 'Rejected as duplicate'].includes(decision)) {
    return redirectWithNotice(res, '/supervisor', 'Choose a valid originality review decision.');
  }
  if (comments.length > 5000) {
    return redirectWithNotice(res, '/supervisor', 'Reviewer comments must be 5,000 characters or fewer.');
  }
  if (decision === 'Rejected as duplicate' && !comments) {
    return redirectWithNotice(res, '/supervisor', 'A reason is required when rejecting a proposal as a duplicate.');
  }

  const transaction = await sequelize.transaction();
  try {
    const proposal = await Proposal.findOne({
      where: { proposalId: req.params.id, supervisorEmail: req.user.id },
      transaction,
      lock: transaction.LOCK.UPDATE
    });
    if (!proposal) {
      await transaction.rollback();
      return res.status(404).render('not-found');
    }

    const check = await OriginalityCheck.findOne({
      where: {
        checkId: req.params.checkId,
        proposalId: proposal.proposalId,
        reviewStatus: 'Pending'
      },
      transaction,
      lock: transaction.LOCK.UPDATE
    });
    if (!check) {
      await transaction.rollback();
      return redirectWithNotice(res, '/supervisor', 'This originality check is no longer awaiting supervisor review.');
    }

    const latestCheck = await OriginalityCheck.findOne({
      where: { proposalId: proposal.proposalId },
      order: [['createdAt', 'DESC'], ['checkId', 'DESC']],
      transaction
    });
    if (!latestCheck || latestCheck.checkId !== check.checkId) {
      await check.update({ reviewStatus: 'Superseded' }, { transaction });
      await transaction.commit();
      return redirectWithNotice(res, '/supervisor', 'A newer revision has a fresh originality check; review that result instead.');
    }

    const reviewStatus = decision === 'Cleared as original' ? 'Cleared' : 'Rejected';
    await check.update({ reviewStatus }, { transaction });
    await OriginalityDecision.create({
      checkId: check.checkId,
      reviewerEmail: req.user.id,
      decision,
      comments
    }, { transaction });
    if (reviewStatus === 'Rejected') {
      await proposal.update({ status: 'Rejected' }, { transaction });
    }
    await transaction.commit();

    return redirectWithNotice(
      res,
      '/supervisor',
      reviewStatus === 'Cleared'
        ? 'Match reviewed as not duplicate. You may now approve or reject the proposal.'
        : 'Proposal rejected as a duplicate. The student can revise and submit it for a fresh check.'
    );
  } catch (error) {
    await transaction.rollback();
    next(error);
  }
});

app.post('/coordinator/accounts', requireRole('coordinator'), async (req, res, next) => {
  try {
    const firstName = String(req.body.firstName || '').trim();
    const lastName = String(req.body.lastName || '').trim();
    const email = String(req.body.email || '').trim().toLowerCase();
    const password = String(req.body.password || '');
    if (!firstName || !lastName || !email || password.length < 8) {
      return redirectWithNotice(res, '/coordinator', 'Enter all coordinator details and a password of at least 8 characters.');
    }
    if (firstName.length > 80 || lastName.length > 80 || email.length > 190 || !/^[^\s@]+@[^\s@]+$/.test(email)) {
      return redirectWithNotice(res, '/coordinator', 'Check the length and format of the coordinator details.');
    }
    await Coordinator.create({
      coordinatorEmail: email,
      coordinatorFirstName: firstName,
      coordinatorLastName: lastName,
      passwordHash: hashPassword(password)
    });
    redirectWithNotice(res, '/coordinator', 'Coordinator account created.');
  } catch (error) {
    if (error.name === 'SequelizeUniqueConstraintError') {
      return redirectWithNotice(res, '/coordinator', 'A coordinator with that email already exists.');
    }
    next(error);
  }
});

app.post('/coordinator/projects', requireRole('coordinator'), async (req, res, next) => {
  try {
    const projectCode = String(req.body.projectCode || '').trim();
    const projectName = String(req.body.projectName || '').trim();
    const projectProblems = String(req.body.projectProblems || '').trim();
    const projectSolutions = String(req.body.projectSolutions || '').trim();
    const projectAbstract = String(req.body.projectAbstract || '').trim();
    const optionCode = String(req.body.optionCode || '').trim();
    const projectDissertation = safeHttpUrl(req.body.projectDissertation);
    const projectSourceCodes = safeHttpUrl(req.body.projectSourceCodes);
    if (!projectCode || !projectName || !projectProblems || !projectSolutions || !projectAbstract || !optionCode) {
      return redirectWithNotice(res, '/coordinator', 'Complete all required completed-project fields.');
    }
    if (projectCode.length > 30 || projectName.length > 180 || optionCode.length > 30) {
      return redirectWithNotice(res, '/coordinator', 'Project code must be 30 characters or fewer and project name 180 characters or fewer.');
    }
    if ((String(req.body.projectDissertation || '').trim() && !projectDissertation) ||
        (String(req.body.projectSourceCodes || '').trim() && !projectSourceCodes)) {
      return redirectWithNotice(res, '/coordinator', 'Dissertation and source-code links must use http or https URLs.');
    }
    if (!await Option.findByPk(optionCode)) {
      return redirectWithNotice(res, '/coordinator', 'Choose a program that already exists.');
    }
    await Project.create({
      projectCode,
      projectName,
      projectProblems,
      projectSolutions,
      projectAbstract,
      projectDissertation,
      projectSourceCodes,
      optionCode
    });
    redirectWithNotice(res, '/coordinator', 'Completed project added to the searchable library.');
  } catch (error) {
    if (error.name === 'SequelizeUniqueConstraintError') {
      return redirectWithNotice(res, '/coordinator', 'A project with that code already exists.');
    }
    next(error);
  }
});

function safeHttpUrl(value) {
  const text = String(value || '').trim();
  if (!text) return null;
  try {
    const url = new URL(text);
    return ['http:', 'https:'].includes(url.protocol) ? url.toString() : null;
  } catch {
    return null;
  }
}

app.post('/coordinator/supervisors', requireRole('coordinator'), async (req, res, next) => {
  try {
    const firstName = String(req.body.firstName || '').trim();
    const lastName = String(req.body.lastName || '').trim();
    const email = String(req.body.email || '').trim().toLowerCase();
    const phone = String(req.body.phone || '').trim();
    const password = String(req.body.password || '');
    if (!firstName || !lastName || !email || !phone || password.length < 8) {
      return redirectWithNotice(res, '/coordinator', 'Enter all supervisor details and a password of at least 8 characters.');
    }
    if (firstName.length > 80 || lastName.length > 80 || email.length > 190 ||
        phone.length > 30 || !/^[^\s@]+@[^\s@]+$/.test(email)) {
      return redirectWithNotice(res, '/coordinator', 'Check the length and format of the supervisor details.');
    }
    await Supervisor.create({
      supervisorEmail: email,
      supervisorFirstName: firstName,
      supervisorLastName: lastName,
      supervisorPhoneNumber: phone,
      passwordHash: hashPassword(password)
    });
    redirectWithNotice(res, '/coordinator', 'Supervisor account created.');
  } catch (error) {
    if (error.name === 'SequelizeUniqueConstraintError') {
      return redirectWithNotice(res, '/coordinator', 'A supervisor with that email already exists.');
    }
    next(error);
  }
});

app.post('/coordinator/proposals/:id/assign', requireRole('coordinator'), async (req, res, next) => {
  try {
    const [proposal, supervisor] = await Promise.all([
      Proposal.findByPk(req.params.id),
      Supervisor.findByPk(String(req.body.supervisorEmail || '').trim().toLowerCase())
    ]);
    if (!proposal || !supervisor || proposal.status === 'Approved') {
      return redirectWithNotice(res, '/coordinator', 'Choose a valid, not-yet-approved proposal and supervisor.');
    }
    await proposal.update({ supervisorEmail: supervisor.supervisorEmail, status: 'Under review' });
    redirectWithNotice(res, '/coordinator', 'Supervisor assigned.');
  } catch (error) {
    next(error);
  }
});

app.get('/supervisor/login', (req, res) => res.render('supervisor-login'));
app.post('/supervisor/login', async (req, res, next) => {
  try {
    const email = String(req.body.email || '').trim().toLowerCase();
    const supervisor = await Supervisor.unscoped().findByPk(email);
    if (!supervisor || !verifyPassword(String(req.body.password || ''), supervisor.passwordHash)) {
      return redirectWithNotice(res, '/supervisor/login', 'Email or password is incorrect.');
    }
    setSession(res, {
      role: 'supervisor',
      id: supervisor.supervisorEmail,
      name: supervisor.supervisorFirstName,
      hasProfileImage: Boolean(supervisor.profileImage)
    });
    res.redirect('/supervisor');
  } catch (error) {
    next(error);
  }
});

app.get('/supervisor/profile-image', requireRole('supervisor'), (req, res, next) => (
  sendUserProfileImage(Supervisor, req.user.id, 'supervisor', res, next)
));

app.get('/supervisor/profile', requireRole('supervisor'), async (req, res, next) => {
  try {
    const supervisor = await Supervisor.findByPk(req.user.id);
    if (!supervisor) {
      clearSession(res);
      return res.redirect('/supervisor/login');
    }
    res.render('supervisor-profile', { supervisor });
  } catch (error) {
    next(error);
  }
});

app.post('/supervisor/profile', requireRole('supervisor'), handleProfileImageUpload('/supervisor/profile'), async (req, res, next) => {
  let uploadedImagePath = null;
  try {
    const supervisor = await Supervisor.unscoped().findByPk(req.user.id);
    if (!supervisor) {
      clearSession(res);
      return res.redirect('/supervisor/login');
    }

    const firstName = String(req.body.supervisorFirstName || '').trim();
    const lastName = String(req.body.supervisorLastName || '').trim();
    const phoneNumber = String(req.body.supervisorPhoneNumber || '').trim();
    const password = String(req.body.password || '');
    const confirmPassword = String(req.body.confirmPassword || '');

    if (!firstName || !lastName || !phoneNumber) {
      return redirectWithNotice(res, '/supervisor/profile', 'Complete all required profile fields.');
    }
    if (firstName.length > 80 || lastName.length > 80 || phoneNumber.length > 30) {
      return redirectWithNotice(res, '/supervisor/profile', 'Check the length of your profile information.');
    }
    if (password || confirmPassword) {
      if (password.length < 8) {
        return redirectWithNotice(res, '/supervisor/profile', 'Password must be at least 8 characters.');
      }
      if (password !== confirmPassword) {
        return redirectWithNotice(res, '/supervisor/profile', 'Password and confirmation do not match.');
      }
    }

    const profileImageExtension = req.file ? getProfileImageExtension(req.file) : null;
    if (req.file && !profileImageExtension) {
      return redirectWithNotice(res, '/supervisor/profile', 'The uploaded file is not a valid JPEG, PNG, or WebP image.');
    }

    let profileImage = supervisor.profileImage;
    if (req.file && profileImageExtension) {
      const saved = await saveUploadedProfileImage(req.file, profileImageExtension);
      profileImage = saved.fileName;
      uploadedImagePath = saved.filePath;
    }

    const previousProfileImage = supervisor.profileImage;
    const changes = {
      supervisorFirstName: firstName,
      supervisorLastName: lastName,
      supervisorPhoneNumber: phoneNumber,
      profileImage
    };
    if (password) changes.passwordHash = hashPassword(password);
    await supervisor.update(changes);

    setSession(res, {
      role: 'supervisor',
      id: supervisor.supervisorEmail,
      name: supervisor.supervisorFirstName,
      hasProfileImage: Boolean(supervisor.profileImage)
    });

    if (previousProfileImage && previousProfileImage !== profileImage &&
        /^[a-f0-9]{32}\.(?:jpg|png|webp)$/.test(previousProfileImage)) {
      try {
        await removeProfileImage(path.join(PROFILE_IMAGE_DIRECTORY, previousProfileImage));
      } catch (cleanupError) {
        console.error('Unable to remove the replaced supervisor profile image:', cleanupError);
        return redirectWithNotice(res, '/supervisor/profile', 'Profile saved, but the previous image could not be removed.');
      }
    }
    redirectWithNotice(res, '/supervisor/profile', 'Profile updated successfully.');
  } catch (error) {
    if (uploadedImagePath) {
      try {
        await removeProfileImage(uploadedImagePath);
      } catch (cleanupError) {
        console.error('Unable to remove an unclaimed profile image:', cleanupError);
        return next(cleanupError);
      }
    }
    next(error);
  }
});

app.get('/supervisor', requireRole('supervisor'), async (req, res, next) => {
  try {
    const [supervisor, proposals, completedSubmissions] = await Promise.all([
      Supervisor.findByPk(req.user.id),
      Proposal.findAll({
        where: { supervisorEmail: req.user.id },
        include: [Student],
        order: [['updatedAt', 'DESC']]
      }),
      CompletedProjectSubmission.findAll({
        where: { status: 'Under review' },
        include: [{
          model: Proposal,
          where: { supervisorEmail: req.user.id },
          include: [Student]
        }],
        order: [['createdAt', 'ASC']]
      })
    ]);
    if (!supervisor) {
      clearSession(res);
      return res.redirect('/supervisor/login');
    }
    const proposalIds = proposals.map((proposal) => proposal.proposalId);
    const checks = proposalIds.length
      ? await OriginalityCheck.findAll({
        where: { proposalId: { [Op.in]: proposalIds } },
        include: [OriginalityMatch],
        order: [['createdAt', 'DESC'], ['checkId', 'DESC']]
      })
      : [];
    const originalityChecks = new Map();
    for (const check of checks) {
      if (!originalityChecks.has(check.proposalId)) originalityChecks.set(check.proposalId, check);
    }
    res.render('supervisor', { supervisor, proposals, completedSubmissions, originalityChecks });
  } catch (error) {
    next(error);
  }
});

app.post('/supervisor/proposals/:id/status', requireRole('supervisor'), async (req, res, next) => {
  try {
    const status = String(req.body.status || '');
    if (!['Under review', 'Approved', 'Rejected'].includes(status)) {
      return redirectWithNotice(res, '/supervisor', 'Choose a valid proposal status.');
    }
    const proposal = await Proposal.findOne({
      where: { proposalId: req.params.id, supervisorEmail: req.user.id }
    });
    if (!proposal) return res.status(404).render('not-found');
    if (await hasPendingOriginalityReview(proposal.proposalId)) {
      return redirectWithNotice(res, '/supervisor', 'Review the detected project match before changing this proposal status.');
    }
    const latestCheck = await OriginalityCheck.findOne({
      where: { proposalId: proposal.proposalId },
      order: [['createdAt', 'DESC'], ['checkId', 'DESC']]
    });
    if (latestCheck && latestCheck.reviewStatus === 'Rejected') {
      return redirectWithNotice(res, '/supervisor', 'The student must revise and resubmit this proposal after it was rejected as a duplicate.');
    }
    if (proposal.status === 'Approved' && status !== 'Approved') {
      return redirectWithNotice(res, '/supervisor', 'Approved proposals cannot be reopened.');
    }
    await proposal.update({ status });
    redirectWithNotice(res, '/supervisor', 'Proposal status updated.');
  } catch (error) {
    next(error);
  }
});

app.post('/supervisor/completed-projects/:id/review', requireRole('supervisor'), async (req, res, next) => {
  const status = String(req.body.status || '');
  if (!['Approved', 'Rejected'].includes(status)) {
    return redirectWithNotice(res, '/supervisor', 'Choose approve or reject for the completed project.');
  }

  try {
    const submission = await CompletedProjectSubmission.findByPk(req.params.id, {
      include: [Proposal]
    });
    if (!submission || !submission.Proposal || submission.Proposal.supervisorEmail !== req.user.id) {
      return res.status(404).render('not-found');
    }
    if (submission.status !== 'Under review') {
      return redirectWithNotice(res, '/supervisor', 'This completed project has already been reviewed.');
    }

    if (status === 'Rejected') {
      await submission.update({ status });
      return redirectWithNotice(res, '/supervisor', 'Completed project rejected. The student can revise and resubmit it.');
    }

    const transaction = await sequelize.transaction();
    try {
      await Project.create({
        projectCode: submission.projectCode,
        projectName: submission.projectName,
        projectProblems: submission.projectProblems,
        projectSolutions: submission.projectSolutions,
        projectAbstract: submission.projectAbstract,
        projectDissertation: submission.projectDissertation,
        projectSourceCodes: submission.projectSourceCodes,
        optionCode: submission.optionCode
      }, { transaction });
      await submission.update({ status: 'Approved' }, { transaction });
      await transaction.commit();
    } catch (error) {
      await transaction.rollback();
      if (error.name === 'SequelizeUniqueConstraintError') {
        return redirectWithNotice(res, '/supervisor', 'That project code is already published. Reject the submission so the student can resubmit it with another code.');
      }
      throw error;
    }
    redirectWithNotice(res, '/supervisor', 'Completed project approved and published to the project library.');
  } catch (error) {
    next(error);
  }
});

app.use((req, res) => res.status(404).render('not-found'));
app.use((error, req, res, next) => {
  console.error(error);
  if (res.headersSent) return next(error);
  if (typeof res.locals.user === 'undefined') res.locals.user = null;
  if (typeof res.locals.notice === 'undefined') res.locals.notice = '';
  res.status(500).render('error');
});

async function start() {
  await sequelize.authenticate();
  await initializeSimilarityModel();
  await sequelize.sync();
  await migrateOriginalitySchema();
  await migrateStudentProfileImageSchema();
  await migrateSupervisorProfileImageSchema();
  await migrateStudentDepartmentSchema();
  await seedAcademicCatalog();
  await seedInitialCoordinator();
  app.listen(PORT, () => console.log(`RP Musanze FYP Portal running at http://localhost:${PORT}`));
}

async function seedAcademicCatalog() {
  for (const department of ACADEMIC_CATALOG) {
    for (const option of department.options) {
      await Option.upsert(option);
    }
    await Department.upsert({
      departmentCode: department.departmentCode,
      departmentName: department.departmentName,
      optionCode: department.options[0].optionCode
    });
  }
}

async function migrateOriginalitySchema() {
  const queryInterface = sequelize.getQueryInterface();
  const tables = (await queryInterface.showAllTables()).map(String);
  const tableName = tables.find((name) => name.toLowerCase() === 'originalitymatch');
  if (!tableName) throw new Error('OriginalityMatch table is missing after schema synchronization.');

  const columns = await queryInterface.describeTable(tableName);
  if (!columns.matchedSubmissionId) {
    await queryInterface.addColumn(tableName, 'matchedSubmissionId', {
      type: DataTypes.INTEGER,
      allowNull: true
    });
  }
  if (!String(columns.sourceType.type).includes('CompletedProjectSubmission')) {
    await queryInterface.changeColumn(tableName, 'sourceType', {
      type: DataTypes.ENUM('Proposal', 'Project', 'CompletedProjectSubmission'),
      allowNull: false
    });
  }
}

async function seedInitialCoordinator() {
  if (await Coordinator.count()) return;

  const email = String(process.env.COORDINATOR_EMAIL || '').trim().toLowerCase();
  const password = process.env.COORDINATOR_PASSWORD || '';
  if (!email || password.length < 8) {
    throw new Error('Set COORDINATOR_EMAIL and a COORDINATOR_PASSWORD of at least 8 characters to create the first coordinator account.');
  }

  await Coordinator.create({
    coordinatorEmail: email,
    coordinatorFirstName: 'Program',
    coordinatorLastName: 'Coordinator',
    passwordHash: hashPassword(password)
  });
  console.log(`Created initial coordinator account for ${email}.`);
}

if (require.main === module) {
  start().catch((error) => {
    console.error('Unable to start the FYP Portal:', error);
    process.exitCode = 1;
  });
}

module.exports = {
  app,
  start,
  migrateOriginalitySchema,
  migrateStudentProfileImageSchema,
  migrateSupervisorProfileImageSchema,
  migrateStudentDepartmentSchema,
  ACADEMIC_CATALOG
};
