const { DataTypes } = require('sequelize');
const sequelize = require('./sequelize');

const Student = sequelize.define('Student', {
  studentRegNumber: { type: DataTypes.STRING(30), primaryKey: true },
  studentFirstName: { type: DataTypes.STRING(80), allowNull: false },
  studentLastName: { type: DataTypes.STRING(80), allowNull: false },
  studentGender: { type: DataTypes.STRING(30), allowNull: false },
  studentEmail: { type: DataTypes.STRING(190), allowNull: false, unique: true },
  studentPhoneNumber: { type: DataTypes.STRING(30), allowNull: false, unique: true },
  passwordHash: { type: DataTypes.STRING(255), allowNull: false },
  profileImage: { type: DataTypes.STRING(255), allowNull: true },
  departmentCode: { type: DataTypes.STRING(30), allowNull: true },
  optionCode: { type: DataTypes.STRING(30), allowNull: false }
}, {
  tableName: 'Student',
  defaultScope: { attributes: { exclude: ['passwordHash'] } }
});

const Coordinator = sequelize.define('Coordinator', {
  coordinatorEmail: { type: DataTypes.STRING(190), primaryKey: true },
  coordinatorFirstName: { type: DataTypes.STRING(80), allowNull: false },
  coordinatorLastName: { type: DataTypes.STRING(80), allowNull: false },
  passwordHash: { type: DataTypes.STRING(255), allowNull: false }
}, {
  tableName: 'Coordinator',
  defaultScope: { attributes: { exclude: ['passwordHash'] } }
});

const Option = sequelize.define('Option', {
  optionCode: { type: DataTypes.STRING(30), primaryKey: true },
  optionName: { type: DataTypes.STRING(120), allowNull: false }
}, { tableName: 'Option' });

const Department = sequelize.define('Department', {
  departmentCode: { type: DataTypes.STRING(30), primaryKey: true },
  departmentName: { type: DataTypes.STRING(120), allowNull: false },
  optionCode: { type: DataTypes.STRING(30), allowNull: false }
}, { tableName: 'Department' });

const Project = sequelize.define('Project', {
  projectCode: { type: DataTypes.STRING(30), primaryKey: true },
  projectName: { type: DataTypes.STRING(180), allowNull: false },
  projectProblems: { type: DataTypes.TEXT, allowNull: false },
  projectSolutions: { type: DataTypes.TEXT, allowNull: false },
  projectAbstract: { type: DataTypes.TEXT, allowNull: false },
  projectDissertation: { type: DataTypes.TEXT, allowNull: true },
  projectSourceCodes: { type: DataTypes.TEXT, allowNull: true },
  optionCode: { type: DataTypes.STRING(30), allowNull: false }
}, { tableName: 'Project' });

const Supervisor = sequelize.define('Supervisor', {
  supervisorEmail: { type: DataTypes.STRING(190), primaryKey: true },
  supervisorFirstName: { type: DataTypes.STRING(80), allowNull: false },
  supervisorLastName: { type: DataTypes.STRING(80), allowNull: false },
  supervisorPhoneNumber: { type: DataTypes.STRING(30), allowNull: false },
  projectCode: { type: DataTypes.STRING(30), allowNull: true },
  profileImage: { type: DataTypes.STRING(255), allowNull: true },
  passwordHash: { type: DataTypes.STRING(255), allowNull: false }
}, {
  tableName: 'Supervisor',
  defaultScope: { attributes: { exclude: ['passwordHash'] } }
});

const Proposal = sequelize.define('Proposal', {
  proposalId: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
  title: { type: DataTypes.STRING(180), allowNull: false },
  problem: { type: DataTypes.TEXT, allowNull: false },
  solution: { type: DataTypes.TEXT, allowNull: false },
  abstract: { type: DataTypes.TEXT, allowNull: false },
  status: {
    type: DataTypes.ENUM('Submitted', 'Under review', 'Approved', 'Rejected'),
    allowNull: false,
    defaultValue: 'Submitted'
  },
  studentRegNumber: { type: DataTypes.STRING(30), allowNull: false },
  optionCode: { type: DataTypes.STRING(30), allowNull: false },
  supervisorEmail: { type: DataTypes.STRING(190), allowNull: true }
}, { tableName: 'Proposal' });

const OriginalityCheck = sequelize.define('OriginalityCheck', {
  checkId: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
  proposalId: { type: DataTypes.INTEGER, allowNull: false },
  candidateTitle: { type: DataTypes.STRING(180), allowNull: false },
  candidateProblem: { type: DataTypes.TEXT, allowNull: false },
  candidateSolution: { type: DataTypes.TEXT, allowNull: false },
  candidateAbstract: { type: DataTypes.TEXT, allowNull: false },
  titleSimilarity: { type: DataTypes.DECIMAL(5, 2), allowNull: false, defaultValue: 0 },
  problemSimilarity: { type: DataTypes.DECIMAL(5, 2), allowNull: false, defaultValue: 0 },
  solutionSimilarity: { type: DataTypes.DECIMAL(5, 2), allowNull: false, defaultValue: 0 },
  abstractSimilarity: { type: DataTypes.DECIMAL(5, 2), allowNull: false, defaultValue: 0 },
  overallSimilarity: { type: DataTypes.DECIMAL(5, 2), allowNull: false, defaultValue: 0 },
  similarityBand: {
    type: DataTypes.ENUM('Low similarity', 'Additional review', 'High similarity', 'Very high similarity'),
    allowNull: false
  },
  reviewStatus: {
    type: DataTypes.ENUM('Not required', 'Pending', 'Cleared', 'Rejected', 'Superseded'),
    allowNull: false
  },
  checkedAt: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW }
}, {
  tableName: 'OriginalityCheck',
  indexes: [
    { fields: ['proposalId', 'createdAt'] },
    { fields: ['reviewStatus', 'createdAt'] }
  ]
});

const OriginalityMatch = sequelize.define('OriginalityMatch', {
  matchId: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
  checkId: { type: DataTypes.INTEGER, allowNull: false },
  rank: { type: DataTypes.INTEGER, allowNull: false },
  sourceType: {
    type: DataTypes.ENUM('Proposal', 'Project', 'CompletedProjectSubmission'),
    allowNull: false
  },
  matchedProposalId: { type: DataTypes.INTEGER, allowNull: true },
  matchedProjectCode: { type: DataTypes.STRING(30), allowNull: true },
  matchedSubmissionId: { type: DataTypes.INTEGER, allowNull: true },
  matchedTitle: { type: DataTypes.STRING(180), allowNull: false },
  matchedProblem: { type: DataTypes.TEXT, allowNull: false },
  matchedSolution: { type: DataTypes.TEXT, allowNull: false },
  matchedAbstract: { type: DataTypes.TEXT, allowNull: false },
  titleSimilarity: { type: DataTypes.DECIMAL(5, 2), allowNull: false },
  problemSimilarity: { type: DataTypes.DECIMAL(5, 2), allowNull: false },
  solutionSimilarity: { type: DataTypes.DECIMAL(5, 2), allowNull: false },
  abstractSimilarity: { type: DataTypes.DECIMAL(5, 2), allowNull: false },
  overallSimilarity: { type: DataTypes.DECIMAL(5, 2), allowNull: false }
}, {
  tableName: 'OriginalityMatch',
  indexes: [{ unique: true, fields: ['checkId', 'rank'] }]
});

const OriginalityDecision = sequelize.define('OriginalityDecision', {
  decisionId: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
  checkId: { type: DataTypes.INTEGER, allowNull: false },
  reviewerEmail: { type: DataTypes.STRING(190), allowNull: false },
  decision: {
    type: DataTypes.ENUM('Cleared as original', 'Rejected as duplicate'),
    allowNull: false
  },
  comments: { type: DataTypes.TEXT, allowNull: false }
}, {
  tableName: 'OriginalityDecision',
  indexes: [{ fields: ['checkId', 'createdAt'] }]
});

const CompletedProjectSubmission = sequelize.define('CompletedProjectSubmission', {
  submissionId: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
  projectCode: { type: DataTypes.STRING(30), allowNull: false, unique: true },
  projectName: { type: DataTypes.STRING(180), allowNull: false },
  projectProblems: { type: DataTypes.TEXT, allowNull: false },
  projectSolutions: { type: DataTypes.TEXT, allowNull: false },
  projectAbstract: { type: DataTypes.TEXT, allowNull: false },
  projectDissertation: { type: DataTypes.TEXT, allowNull: true },
  projectSourceCodes: { type: DataTypes.TEXT, allowNull: true },
  status: {
    type: DataTypes.ENUM('Under review', 'Approved', 'Rejected'),
    allowNull: false,
    defaultValue: 'Under review'
  },
  proposalId: { type: DataTypes.INTEGER, allowNull: false, unique: true },
  studentRegNumber: { type: DataTypes.STRING(30), allowNull: false },
  optionCode: { type: DataTypes.STRING(30), allowNull: false }
}, { tableName: 'CompletedProjectSubmission' });

const Message = sequelize.define('Message', {
  messageId: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
  body: { type: DataTypes.TEXT, allowNull: false },
  senderRole: { type: DataTypes.ENUM('student', 'supervisor'), allowNull: false },
  senderId: { type: DataTypes.STRING(190), allowNull: false },
  proposalId: { type: DataTypes.INTEGER, allowNull: false }
}, { tableName: 'Message', updatedAt: false });

Student.belongsTo(Option, { foreignKey: 'optionCode' });
Option.hasMany(Student, { foreignKey: 'optionCode' });
Department.belongsTo(Option, { foreignKey: 'optionCode' });
Project.belongsTo(Option, { foreignKey: 'optionCode' });
Supervisor.belongsTo(Project, { foreignKey: 'projectCode' });
Project.hasMany(Supervisor, { foreignKey: 'projectCode' });
Proposal.belongsTo(Student, { foreignKey: 'studentRegNumber' });
Proposal.belongsTo(Option, { foreignKey: 'optionCode' });
Proposal.belongsTo(Supervisor, { foreignKey: 'supervisorEmail' });
Proposal.hasMany(Message, { foreignKey: 'proposalId' });
Message.belongsTo(Proposal, { foreignKey: 'proposalId' });
Proposal.hasOne(CompletedProjectSubmission, { foreignKey: 'proposalId' });
CompletedProjectSubmission.belongsTo(Proposal, { foreignKey: 'proposalId' });
Proposal.hasMany(OriginalityCheck, { foreignKey: 'proposalId', onDelete: 'CASCADE' });
OriginalityCheck.belongsTo(Proposal, { foreignKey: 'proposalId', onDelete: 'CASCADE' });
OriginalityCheck.hasMany(OriginalityMatch, { foreignKey: 'checkId', onDelete: 'CASCADE' });
OriginalityMatch.belongsTo(OriginalityCheck, { foreignKey: 'checkId', onDelete: 'CASCADE' });
OriginalityCheck.hasMany(OriginalityDecision, { foreignKey: 'checkId', onDelete: 'CASCADE' });
OriginalityDecision.belongsTo(OriginalityCheck, { foreignKey: 'checkId', onDelete: 'CASCADE' });
Student.hasMany(CompletedProjectSubmission, { foreignKey: 'studentRegNumber' });
CompletedProjectSubmission.belongsTo(Student, { foreignKey: 'studentRegNumber' });
Option.hasMany(CompletedProjectSubmission, { foreignKey: 'optionCode' });
CompletedProjectSubmission.belongsTo(Option, { foreignKey: 'optionCode' });

module.exports = {
  sequelize, Student, Coordinator, Option, Department, Project, Supervisor,
  Proposal, OriginalityCheck, OriginalityMatch, OriginalityDecision,
  CompletedProjectSubmission, Message
};
