-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1
-- Generation Time: Dec 11, 2026 at 06:39 PM
-- Server version: 10.4.32-MariaDB
-- PHP Version: 8.2.12

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `fyp`
--

-- --------------------------------------------------------

--
-- Table structure for table `completedprojectsubmission`
--

CREATE TABLE `completedprojectsubmission` (
  `submissionId` int(11) NOT NULL,
  `projectCode` varchar(30) NOT NULL,
  `projectName` varchar(180) NOT NULL,
  `projectProblems` text NOT NULL,
  `projectSolutions` text NOT NULL,
  `projectAbstract` text NOT NULL,
  `projectDissertation` text DEFAULT NULL,
  `projectSourceCodes` text DEFAULT NULL,
  `status` enum('Under review','Approved','Rejected') NOT NULL DEFAULT 'Under review',
  `proposalId` int(11) NOT NULL,
  `studentRegNumber` varchar(30) NOT NULL,
  `optionCode` varchar(30) NOT NULL,
  `createdAt` datetime NOT NULL,
  `updatedAt` datetime NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `coordinator`
--

CREATE TABLE `coordinator` (
  `coordinatorEmail` varchar(190) NOT NULL,
  `coordinatorFirstName` varchar(80) NOT NULL,
  `coordinatorLastName` varchar(80) NOT NULL,
  `passwordHash` varchar(255) NOT NULL,
  `createdAt` datetime NOT NULL,
  `updatedAt` datetime NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `coordinator`
--

INSERT INTO `coordinator` (`coordinatorEmail`, `coordinatorFirstName`, `coordinatorLastName`, `passwordHash`, `createdAt`, `updatedAt`) VALUES
('mupelove@gmail.com', 'Program', 'Coordinator', '005d01ec431d75764a5366eb3e10bd11:629484537741d8adc5b7a23831c0bc0f497ae2e7cc7be45164c5ffa082b84de2a90ffb0cb46a14c5f7f20fce694ec5ef568427e0b940e7edb256c98588244186', '2026-12-10 07:56:34', '2026-12-10 07:56:34');

-- --------------------------------------------------------

--
-- Table structure for table `department`
--

CREATE TABLE `department` (
  `departmentCode` varchar(30) NOT NULL,
  `departmentName` varchar(120) NOT NULL,
  `optionCode` varchar(30) NOT NULL,
  `createdAt` datetime NOT NULL,
  `updatedAt` datetime NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `department`
--

INSERT INTO `department` (`departmentCode`, `departmentName`, `optionCode`, `createdAt`, `updatedAt`) VALUES
('AE', 'Agricultural Engineering (AE)', 'CP', '2026-12-11 13:42:07', '2026-12-11 16:45:30'),
('CE', 'Civil Engineering (CE)', 'CT', '2026-12-11 13:42:07', '2026-12-11 16:45:30'),
('EEE', 'Electrical and Electronics Engineering Department (EEE)', 'ET', '2026-12-11 13:42:07', '2026-12-11 16:45:30'),
('HM', 'Hospitality Management (HM)', 'CA', '2026-12-11 13:42:07', '2026-12-11 16:45:30'),
('ICT', 'Information and Communication Technology (ICT)', 'IT', '2026-12-11 13:42:07', '2026-12-11 16:45:30');

-- --------------------------------------------------------

--
-- Table structure for table `message`
--

CREATE TABLE `message` (
  `messageId` int(11) NOT NULL,
  `body` text NOT NULL,
  `senderRole` enum('student','supervisor') NOT NULL,
  `senderId` varchar(190) NOT NULL,
  `proposalId` int(11) NOT NULL,
  `createdAt` datetime NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `message`
--

INSERT INTO `message` (`messageId`, `body`, `senderRole`, `senderId`, `proposalId`, `createdAt`) VALUES
(1, 'hello student', 'supervisor', 'gilbert@gmail.com', 3, '2026-12-10 06:48:24'),
(2, 'hii, my supervisor', 'student', '25RP04992', 5, '2026-12-10 07:37:28'),
(3, 'hii student', 'supervisor', 'gilbert@gmail.com', 5, '2026-12-10 07:39:38'),
(4, 'i have problem in my project', 'student', '25RP04992', 5, '2026-12-10 12:12:43');

-- --------------------------------------------------------

--
-- Table structure for table `option`
--

CREATE TABLE `option` (
  `optionCode` varchar(30) NOT NULL,
  `optionName` varchar(120) NOT NULL,
  `createdAt` datetime NOT NULL,
  `updatedAt` datetime NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `option`
--

INSERT INTO `option` (`optionCode`, `optionName`, `createdAt`, `updatedAt`) VALUES
('CA', 'Culinary Arts', '2026-12-11 13:42:07', '2026-12-11 16:45:30'),
('CP', 'Crop Production', '2026-12-11 13:42:07', '2026-12-11 16:45:30'),
('CT', 'Construction Technology', '2026-12-11 13:42:07', '2026-12-11 16:45:30'),
('EAT', 'Electrical Automation Technology', '2026-12-11 13:42:07', '2026-12-11 16:45:30'),
('ECOM', 'E-commerce', '2026-12-11 13:42:07', '2026-12-11 16:45:30'),
('ET', 'Electrical Technology', '2026-12-11 13:42:07', '2026-12-11 16:45:30'),
('FB', 'Food and Beverage', '2026-12-11 13:42:07', '2026-12-11 16:45:30'),
('FP', 'Food Processing', '2026-12-11 13:42:07', '2026-12-11 16:45:30'),
('HT', 'Highway Technology', '2026-12-11 13:42:07', '2026-12-11 16:45:30'),
('ICT', 'IT', '2026-12-09 14:45:53', '2026-12-09 14:45:53'),
('IDT', 'Irrigation and Drainage Technology', '2026-12-11 13:42:07', '2026-12-11 16:45:30'),
('IT', 'Information Technology (IT)', '2026-12-11 13:42:07', '2026-12-11 16:45:30'),
('RD', 'Room Division', '2026-12-11 13:42:07', '2026-12-11 16:45:30'),
('WST', 'Water and Sanitation Technology', '2026-12-11 13:42:07', '2026-12-11 16:45:30');

-- --------------------------------------------------------

--
-- Table structure for table `originalitycheck`
--

CREATE TABLE `originalitycheck` (
  `checkId` int(11) NOT NULL,
  `proposalId` int(11) NOT NULL,
  `candidateTitle` varchar(180) NOT NULL,
  `candidateProblem` text NOT NULL,
  `candidateSolution` text NOT NULL,
  `candidateAbstract` text NOT NULL,
  `titleSimilarity` decimal(5,2) NOT NULL DEFAULT 0.00,
  `problemSimilarity` decimal(5,2) NOT NULL DEFAULT 0.00,
  `solutionSimilarity` decimal(5,2) NOT NULL DEFAULT 0.00,
  `abstractSimilarity` decimal(5,2) NOT NULL DEFAULT 0.00,
  `overallSimilarity` decimal(5,2) NOT NULL DEFAULT 0.00,
  `similarityBand` enum('Low similarity','Additional review','High similarity','Very high similarity') NOT NULL,
  `reviewStatus` enum('Not required','Pending','Cleared','Rejected','Superseded') NOT NULL,
  `checkedAt` datetime NOT NULL DEFAULT current_timestamp(),
  `createdAt` datetime NOT NULL,
  `updatedAt` datetime NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `originalitycheck`
--

INSERT INTO `originalitycheck` (`checkId`, `proposalId`, `candidateTitle`, `candidateProblem`, `candidateSolution`, `candidateAbstract`, `titleSimilarity`, `problemSimilarity`, `solutionSimilarity`, `abstractSimilarity`, `overallSimilarity`, `similarityBand`, `reviewStatus`, `checkedAt`, `createdAt`, `updatedAt`) VALUES
(3, 9, 'Online Student Attendance Management System', 'Many educational institutions record student attendance manually using paper registers. This process consumes time, causes errors, makes it difficult to track absenteeism, and delays attendance report generation.', 'The proposed system will provide a web-based platform that enables teachers to record student attendance electronically, administrators to monitor attendance, and management to generate attendance reports.', 'The Online Student Attendance Management System is a web-based application designed to improve attendance management in educational institutions. It replaces traditional paper-based attendance recording with a computerized solution that improves accuracy, efficiency, and accessibility of attendance information.', 100.00, 100.00, 100.00, 100.00, 100.00, 'Very high similarity', 'Pending', '2026-12-10 20:04:51', '2026-12-10 20:04:51', '2026-12-10 20:04:51'),
(8, 13, 'Online Student Project Management System', 'Educational institutions experience difficulties monitoring student final year projects, assigning supervisors, tracking project progress, and identifying previously developed projects.', 'The system will provide project registration, project searching, supervisor assignment, project progress monitoring, and student-supervisor communication.', 'The Final Year Project Monitoring System aims to improve the management of academic projects by providing a centralized platform for students, supervisors, and academic management.', 45.02, 48.33, 50.24, 47.25, 47.91, 'Additional review', 'Rejected', '2026-12-10 21:50:13', '2026-12-10 21:50:13', '2026-12-10 21:57:36'),
(9, 14, 'Smart Campus Water Storage and Automated Irrigation Monitoring System', 'Campus water tanks and demonstration gardens at RP Musanze College are currently checked manually by maintenance staff. Tank overflows, undetected pump failures, and delayed irrigation lead to water waste, higher electricity costs, and inconsistent moisture levels for practical agricultural plots.', 'Build an IoT-assisted web platform using ultrasonic tank-level sensors, soil moisture probes, and automated solenoid valves connected to a central dashboard. Staff receive instant low-level and leak alerts, monitor daily water consumption trends, and schedule or override irrigation zones remotely.', 'This project presents a real-time water storage and automated irrigation management system tailored for RP Musanze College. By combining low-cost microcontroller sensor nodes with a web monitoring dashboard, the system prevents tank overflow, automates garden watering based on soil moisture thresholds, and provides historical usage reports for campus facility planning.', 44.65, 27.43, 17.88, 37.28, 30.35, 'Low similarity', 'Not required', '2026-12-11 16:23:41', '2026-12-11 16:23:41', '2026-12-11 16:23:41'),
(10, 15, 'Digital Classroom Roll-Call and Learner Presence Tracking Portal', 'Lecturers spend valuable class time calling out paper registers, and manual attendance sheets are easily lost or altered, making it hard for academic staff to identify chronically absent students early.', 'Develop a web and mobile attendance portal where instructors record daily class presence using QR check-ins, automatically calculate attendance percentages per module, and flag students who fall below the minimum threshold.', 'The digital attendance portal replaces paper sign-in sheets with fast electronic check-ins and real-time reporting so lecturers and administrators can track student participation accurately across every semester.', 54.81, 76.96, 59.55, 77.14, 66.23, 'High similarity', 'Cleared', '2026-12-11 16:29:56', '2026-12-11 16:29:56', '2026-12-11 16:47:52');

-- --------------------------------------------------------

--
-- Table structure for table `originalitydecision`
--

CREATE TABLE `originalitydecision` (
  `decisionId` int(11) NOT NULL,
  `checkId` int(11) NOT NULL,
  `reviewerEmail` varchar(190) NOT NULL,
  `decision` enum('Cleared as original','Rejected as duplicate') NOT NULL,
  `comments` text NOT NULL,
  `createdAt` datetime NOT NULL,
  `updatedAt` datetime NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `originalitydecision`
--

INSERT INTO `originalitydecision` (`decisionId`, `checkId`, `reviewerEmail`, `decision`, `comments`, `createdAt`, `updatedAt`) VALUES
(4, 8, 'gilbert@gmail.com', 'Rejected as duplicate', 'cheating', '2026-12-10 21:57:36', '2026-12-10 21:57:36'),
(5, 10, 'gilbert@gmail.com', 'Cleared as original', '', '2026-12-11 16:47:52', '2026-12-11 16:47:52');

-- --------------------------------------------------------

--
-- Table structure for table `originalitymatch`
--

CREATE TABLE `originalitymatch` (
  `matchId` int(11) NOT NULL,
  `checkId` int(11) NOT NULL,
  `rank` int(11) NOT NULL,
  `sourceType` enum('Proposal','Project','CompletedProjectSubmission') NOT NULL,
  `matchedProposalId` int(11) DEFAULT NULL,
  `matchedProjectCode` varchar(30) DEFAULT NULL,
  `matchedTitle` varchar(180) NOT NULL,
  `matchedProblem` text NOT NULL,
  `matchedSolution` text NOT NULL,
  `matchedAbstract` text NOT NULL,
  `titleSimilarity` decimal(5,2) NOT NULL,
  `problemSimilarity` decimal(5,2) NOT NULL,
  `solutionSimilarity` decimal(5,2) NOT NULL,
  `abstractSimilarity` decimal(5,2) NOT NULL,
  `overallSimilarity` decimal(5,2) NOT NULL,
  `createdAt` datetime NOT NULL,
  `updatedAt` datetime NOT NULL,
  `matchedSubmissionId` int(11) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `originalitymatch`
--

INSERT INTO `originalitymatch` (`matchId`, `checkId`, `rank`, `sourceType`, `matchedProposalId`, `matchedProjectCode`, `matchedTitle`, `matchedProblem`, `matchedSolution`, `matchedAbstract`, `titleSimilarity`, `problemSimilarity`, `solutionSimilarity`, `abstractSimilarity`, `overallSimilarity`, `createdAt`, `updatedAt`, `matchedSubmissionId`) VALUES
(11, 3, 1, 'Proposal', 6, NULL, 'Online Student Attendance Management System', 'Many educational institutions record student attendance manually using paper registers. This process consumes time, causes errors, makes it difficult to track absenteeism, and delays attendance report generation.', 'The proposed system will provide a web-based platform that enables teachers to record student attendance electronically, administrators to monitor attendance, and management to generate attendance reports.', 'The Online Student Attendance Management System is a web-based application designed to improve attendance management in educational institutions. It replaces traditional paper-based attendance recording with a computerized solution that improves accuracy, efficiency, and accessibility of attendance information.', 100.00, 100.00, 100.00, 100.00, 100.00, '2026-12-10 20:04:51', '2026-12-10 20:04:51', NULL),
(12, 3, 2, 'Proposal', 3, NULL, 'Smart Student Attendance Management System', 'Project Problems\r\nMany educational institutions still use manual attendance registers to record student attendance. This process consumes time, can lead to inaccurate records, and makes it difficult to generate attendance reports.', 'Project Solutions\r\nThe proposed system will provide a digital attendance management platform that allows lecturers to record student attendance electronically using QR codes. Students can view their attendance records, while administrators can generate attendance reports.', 'Project Abstract\r\n\r\nThe Smart Student Attendance Management System is a web-based application designed to improve attendance monitoring in higher learning institutions. The system will automate attendance recording, reduce paperwork, improve accuracy and provide real-time attendance reports. It will use QR code technology to simplify attendance registration and provide students and lecturers with convenient access to attendance information.', 85.18, 86.07, 72.53, 80.34, 80.93, '2026-12-10 20:04:51', '2026-12-10 20:04:51', NULL),
(13, 3, 3, 'Proposal', 4, NULL, 'Smart Student Attendance Management System', 'Project Problems\r\n\r\nMany educational institutions still use manual attendance registers to record student attendance. This process consumes time, can lead to inaccurate records, and makes it difficult to generate attendance reports.', 'Project Solutions\r\n\r\nThe proposed system will provide a digital attendance management platform that allows lecturers to record student attendance electronically using QR codes. Students can view their attendance records, while administrators can generate attendance reports.', 'Project Abstract\r\n\r\nThe Smart Student Attendance Management System is a web-based application designed to improve attendance monitoring in higher learning institutions. The system will automate attendance recording, reduce paperwork, improve accuracy and provide real-time attendance reports. It will use QR code technology to simplify attendance registration and provide students and lecturers with convenient access to attendance information.', 85.18, 85.07, 70.27, 80.34, 79.95, '2026-12-10 20:04:51', '2026-12-10 20:04:51', NULL),
(14, 3, 4, 'Proposal', 5, NULL, 'Smart Student Attendance Management System', 'Project Problems\r\n\r\nMany educational institutions still use manual attendance registers to record student attendance. This process consumes time, can lead to inaccurate records, and makes it difficult to generate attendance reports.', 'Project Solutions\r\n\r\nThe proposed system will provide a digital attendance management platform that allows lecturers to record student attendance electronically using QR codes. Students can view their attendance records, while administrators can generate attendance reports.', 'Project Abstract\r\n\r\nThe Smart Student Attendance Management System is a web-based application designed to improve attendance monitoring in higher learning institutions. The system will automate attendance recording, reduce paperwork, improve accuracy and provide real-time attendance reports. It will use QR code technology to simplify attendance registration and provide students and lecturers with convenient access to attendance information.', 85.18, 85.07, 70.27, 80.34, 79.95, '2026-12-10 20:04:51', '2026-12-10 20:04:51', NULL),
(15, 3, 5, 'Proposal', 7, NULL, 'Student Attendance Tracking System', 'chools experience difficulties monitoring student attendance because teachers use manual attendance registers. Finding student attendance records and preparing reports takes considerable time.', 'The system will allow teachers to record attendance digitally and enable school administrators to monitor student attendance records and generate reports.', 'The Digital Student Attendance Tracking System is developed to simplify attendance monitoring in schools. It provides electronic attendance recording, student attendance tracking, and automated report generation to reduce paperwork and improve institutional management.', 86.37, 67.83, 84.15, 80.90, 79.32, '2026-12-10 20:04:51', '2026-12-10 20:04:51', NULL),
(36, 8, 1, 'Proposal', 7, NULL, 'Student Attendance Tracking System', 'chools experience difficulties monitoring student attendance because teachers use manual attendance registers. Finding student attendance records and preparing reports takes considerable time.', 'The system will allow teachers to record attendance digitally and enable school administrators to monitor student attendance records and generate reports.', 'The Digital Student Attendance Tracking System is developed to simplify attendance monitoring in schools. It provides electronic attendance recording, student attendance tracking, and automated report generation to reduce paperwork and improve institutional management.', 45.02, 48.33, 50.24, 47.25, 47.91, '2026-12-10 21:50:13', '2026-12-10 21:50:13', NULL),
(37, 8, 2, 'Proposal', 4, NULL, 'Smart Student Attendance Management System', 'Project Problems\r\n\r\nMany educational institutions still use manual attendance registers to record student attendance. This process consumes time, can lead to inaccurate records, and makes it difficult to generate attendance reports.', 'Project Solutions\r\n\r\nThe proposed system will provide a digital attendance management platform that allows lecturers to record student attendance electronically using QR codes. Students can view their attendance records, while administrators can generate attendance reports.', 'Project Abstract\r\n\r\nThe Smart Student Attendance Management System is a web-based application designed to improve attendance monitoring in higher learning institutions. The system will automate attendance recording, reduce paperwork, improve accuracy and provide real-time attendance reports. It will use QR code technology to simplify attendance registration and provide students and lecturers with convenient access to attendance information.', 42.04, 41.47, 53.90, 44.41, 45.78, '2026-12-10 21:50:13', '2026-12-10 21:50:13', NULL),
(38, 8, 3, 'Proposal', 5, NULL, 'Smart Student Attendance Management System', 'Project Problems\r\n\r\nMany educational institutions still use manual attendance registers to record student attendance. This process consumes time, can lead to inaccurate records, and makes it difficult to generate attendance reports.', 'Project Solutions\r\n\r\nThe proposed system will provide a digital attendance management platform that allows lecturers to record student attendance electronically using QR codes. Students can view their attendance records, while administrators can generate attendance reports.', 'Project Abstract\r\n\r\nThe Smart Student Attendance Management System is a web-based application designed to improve attendance monitoring in higher learning institutions. The system will automate attendance recording, reduce paperwork, improve accuracy and provide real-time attendance reports. It will use QR code technology to simplify attendance registration and provide students and lecturers with convenient access to attendance information.', 42.04, 41.47, 53.90, 44.41, 45.78, '2026-12-10 21:50:13', '2026-12-10 21:50:13', NULL),
(39, 8, 4, 'Proposal', 6, NULL, 'Online Student Attendance Management System', 'Many educational institutions record student attendance manually using paper registers. This process consumes time, causes errors, makes it difficult to track absenteeism, and delays attendance report generation.', 'The proposed system will provide a web-based platform that enables teachers to record student attendance electronically, administrators to monitor attendance, and management to generate attendance reports.', 'The Online Student Attendance Management System is a web-based application designed to improve attendance management in educational institutions. It replaces traditional paper-based attendance recording with a computerized solution that improves accuracy, efficiency, and accessibility of attendance information.', 61.13, 35.28, 47.13, 37.16, 45.58, '2026-12-10 21:50:13', '2026-12-10 21:50:13', NULL),
(40, 8, 5, 'Proposal', 9, NULL, 'Online Student Attendance Management System', 'Many educational institutions record student attendance manually using paper registers. This process consumes time, causes errors, makes it difficult to track absenteeism, and delays attendance report generation.', 'The proposed system will provide a web-based platform that enables teachers to record student attendance electronically, administrators to monitor attendance, and management to generate attendance reports.', 'The Online Student Attendance Management System is a web-based application designed to improve attendance management in educational institutions. It replaces traditional paper-based attendance recording with a computerized solution that improves accuracy, efficiency, and accessibility of attendance information.', 61.13, 35.28, 47.13, 37.16, 45.58, '2026-12-10 21:50:13', '2026-12-10 21:50:13', NULL),
(41, 9, 1, 'Proposal', 4, NULL, 'Smart Student Attendance Management System', 'Project Problems\r\n\r\nMany educational institutions still use manual attendance registers to record student attendance. This process consumes time, can lead to inaccurate records, and makes it difficult to generate attendance reports.', 'Project Solutions\r\n\r\nThe proposed system will provide a digital attendance management platform that allows lecturers to record student attendance electronically using QR codes. Students can view their attendance records, while administrators can generate attendance reports.', 'Project Abstract\r\n\r\nThe Smart Student Attendance Management System is a web-based application designed to improve attendance monitoring in higher learning institutions. The system will automate attendance recording, reduce paperwork, improve accuracy and provide real-time attendance reports. It will use QR code technology to simplify attendance registration and provide students and lecturers with convenient access to attendance information.', 44.65, 27.43, 17.88, 37.28, 30.35, '2026-12-11 16:23:41', '2026-12-11 16:23:41', NULL),
(42, 9, 2, 'Proposal', 5, NULL, 'Smart Student Attendance Management System', 'Project Problems\r\n\r\nMany educational institutions still use manual attendance registers to record student attendance. This process consumes time, can lead to inaccurate records, and makes it difficult to generate attendance reports.', 'Project Solutions\r\n\r\nThe proposed system will provide a digital attendance management platform that allows lecturers to record student attendance electronically using QR codes. Students can view their attendance records, while administrators can generate attendance reports.', 'Project Abstract\r\n\r\nThe Smart Student Attendance Management System is a web-based application designed to improve attendance monitoring in higher learning institutions. The system will automate attendance recording, reduce paperwork, improve accuracy and provide real-time attendance reports. It will use QR code technology to simplify attendance registration and provide students and lecturers with convenient access to attendance information.', 44.65, 27.43, 17.88, 37.28, 30.35, '2026-12-11 16:23:41', '2026-12-11 16:23:41', NULL),
(43, 9, 3, 'Proposal', 13, NULL, 'Online Student Project Management System', 'Educational institutions experience difficulties monitoring student final year projects, assigning supervisors, tracking project progress, and identifying previously developed projects.', 'The system will provide project registration, project searching, supervisor assignment, project progress monitoring, and student-supervisor communication.', 'The Final Year Project Monitoring System aims to improve the management of academic projects by providing a centralized platform for students, supervisors, and academic management.', 33.12, 25.66, 29.38, 36.16, 30.22, '2026-12-11 16:23:41', '2026-12-11 16:23:41', NULL),
(44, 9, 4, 'Proposal', 3, NULL, 'Smart Student Attendance Management System', 'Project Problems\r\nMany educational institutions still use manual attendance registers to record student attendance. This process consumes time, can lead to inaccurate records, and makes it difficult to generate attendance reports.', 'Project Solutions\r\nThe proposed system will provide a digital attendance management platform that allows lecturers to record student attendance electronically using QR codes. Students can view their attendance records, while administrators can generate attendance reports.', 'Project Abstract\r\n\r\nThe Smart Student Attendance Management System is a web-based application designed to improve attendance monitoring in higher learning institutions. The system will automate attendance recording, reduce paperwork, improve accuracy and provide real-time attendance reports. It will use QR code technology to simplify attendance registration and provide students and lecturers with convenient access to attendance information.', 44.65, 26.52, 17.65, 37.28, 30.01, '2026-12-11 16:23:41', '2026-12-11 16:23:41', NULL),
(45, 9, 5, 'Proposal', 6, NULL, 'Online Student Attendance Management System', 'Many educational institutions record student attendance manually using paper registers. This process consumes time, causes errors, makes it difficult to track absenteeism, and delays attendance report generation.', 'The proposed system will provide a web-based platform that enables teachers to record student attendance electronically, administrators to monitor attendance, and management to generate attendance reports.', 'The Online Student Attendance Management System is a web-based application designed to improve attendance management in educational institutions. It replaces traditional paper-based attendance recording with a computerized solution that improves accuracy, efficiency, and accessibility of attendance information.', 34.91, 25.64, 26.85, 32.71, 29.38, '2026-12-11 16:23:41', '2026-12-11 16:23:41', NULL),
(46, 10, 1, 'Proposal', 6, NULL, 'Online Student Attendance Management System', 'Many educational institutions record student attendance manually using paper registers. This process consumes time, causes errors, makes it difficult to track absenteeism, and delays attendance report generation.', 'The proposed system will provide a web-based platform that enables teachers to record student attendance electronically, administrators to monitor attendance, and management to generate attendance reports.', 'The Online Student Attendance Management System is a web-based application designed to improve attendance management in educational institutions. It replaces traditional paper-based attendance recording with a computerized solution that improves accuracy, efficiency, and accessibility of attendance information.', 54.81, 76.96, 59.55, 77.14, 66.23, '2026-12-11 16:29:56', '2026-12-11 16:29:56', NULL),
(47, 10, 2, 'Proposal', 9, NULL, 'Online Student Attendance Management System', 'Many educational institutions record student attendance manually using paper registers. This process consumes time, causes errors, makes it difficult to track absenteeism, and delays attendance report generation.', 'The proposed system will provide a web-based platform that enables teachers to record student attendance electronically, administrators to monitor attendance, and management to generate attendance reports.', 'The Online Student Attendance Management System is a web-based application designed to improve attendance management in educational institutions. It replaces traditional paper-based attendance recording with a computerized solution that improves accuracy, efficiency, and accessibility of attendance information.', 54.81, 76.96, 59.55, 77.14, 66.23, '2026-12-11 16:29:56', '2026-12-11 16:29:56', NULL),
(48, 10, 3, 'Proposal', 3, NULL, 'Smart Student Attendance Management System', 'Project Problems\r\nMany educational institutions still use manual attendance registers to record student attendance. This process consumes time, can lead to inaccurate records, and makes it difficult to generate attendance reports.', 'Project Solutions\r\nThe proposed system will provide a digital attendance management platform that allows lecturers to record student attendance electronically using QR codes. Students can view their attendance records, while administrators can generate attendance reports.', 'Project Abstract\r\n\r\nThe Smart Student Attendance Management System is a web-based application designed to improve attendance monitoring in higher learning institutions. The system will automate attendance recording, reduce paperwork, improve accuracy and provide real-time attendance reports. It will use QR code technology to simplify attendance registration and provide students and lecturers with convenient access to attendance information.', 47.21, 73.08, 72.46, 67.55, 65.60, '2026-12-11 16:29:56', '2026-12-11 16:29:56', NULL),
(49, 10, 4, 'Proposal', 4, NULL, 'Smart Student Attendance Management System', 'Project Problems\r\n\r\nMany educational institutions still use manual attendance registers to record student attendance. This process consumes time, can lead to inaccurate records, and makes it difficult to generate attendance reports.', 'Project Solutions\r\n\r\nThe proposed system will provide a digital attendance management platform that allows lecturers to record student attendance electronically using QR codes. Students can view their attendance records, while administrators can generate attendance reports.', 'Project Abstract\r\n\r\nThe Smart Student Attendance Management System is a web-based application designed to improve attendance monitoring in higher learning institutions. The system will automate attendance recording, reduce paperwork, improve accuracy and provide real-time attendance reports. It will use QR code technology to simplify attendance registration and provide students and lecturers with convenient access to attendance information.', 47.21, 71.03, 71.78, 67.55, 64.78, '2026-12-11 16:29:56', '2026-12-11 16:29:56', NULL),
(50, 10, 5, 'Proposal', 5, NULL, 'Smart Student Attendance Management System', 'Project Problems\r\n\r\nMany educational institutions still use manual attendance registers to record student attendance. This process consumes time, can lead to inaccurate records, and makes it difficult to generate attendance reports.', 'Project Solutions\r\n\r\nThe proposed system will provide a digital attendance management platform that allows lecturers to record student attendance electronically using QR codes. Students can view their attendance records, while administrators can generate attendance reports.', 'Project Abstract\r\n\r\nThe Smart Student Attendance Management System is a web-based application designed to improve attendance monitoring in higher learning institutions. The system will automate attendance recording, reduce paperwork, improve accuracy and provide real-time attendance reports. It will use QR code technology to simplify attendance registration and provide students and lecturers with convenient access to attendance information.', 47.21, 71.03, 71.78, 67.55, 64.78, '2026-12-11 16:29:56', '2026-12-11 16:29:56', NULL);

-- --------------------------------------------------------

--
-- Table structure for table `project`
--

CREATE TABLE `project` (
  `projectCode` varchar(30) NOT NULL,
  `projectName` varchar(180) NOT NULL,
  `projectProblems` text NOT NULL,
  `projectSolutions` text NOT NULL,
  `projectAbstract` text NOT NULL,
  `projectDissertation` text DEFAULT NULL,
  `projectSourceCodes` text DEFAULT NULL,
  `optionCode` varchar(30) NOT NULL,
  `createdAt` datetime NOT NULL,
  `updatedAt` datetime NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `proposal`
--

CREATE TABLE `proposal` (
  `proposalId` int(11) NOT NULL,
  `title` varchar(180) NOT NULL,
  `problem` text NOT NULL,
  `solution` text NOT NULL,
  `abstract` text NOT NULL,
  `status` enum('Submitted','Under review','Approved','Rejected') NOT NULL DEFAULT 'Submitted',
  `studentRegNumber` varchar(30) NOT NULL,
  `optionCode` varchar(30) NOT NULL,
  `supervisorEmail` varchar(190) DEFAULT NULL,
  `createdAt` datetime NOT NULL,
  `updatedAt` datetime NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `proposal`
--

INSERT INTO `proposal` (`proposalId`, `title`, `problem`, `solution`, `abstract`, `status`, `studentRegNumber`, `optionCode`, `supervisorEmail`, `createdAt`, `updatedAt`) VALUES
(1, 'mcc', 'wefghjhgrvb', 'dgh hjukliukythgr', 'wfeghfgjhkj.,m dve', 'Submitted', '24rp04992', 'ICT', NULL, '2026-12-09 15:10:20', '2026-12-09 15:10:20'),
(2, 'retyui', 'dtyfvu7ty8oihn9jougft6rfv6f', 'rextcyvubinomp,', 'erxtcyvubino', 'Under review', '24RP07281', 'ICT', 'gmuhaturukundo@gmail.com', '2026-12-09 15:47:20', '2026-12-09 15:54:10'),
(3, 'Smart Student Attendance Management System', 'Project Problems\r\nMany educational institutions still use manual attendance registers to record student attendance. This process consumes time, can lead to inaccurate records, and makes it difficult to generate attendance reports.', 'Project Solutions\r\nThe proposed system will provide a digital attendance management platform that allows lecturers to record student attendance electronically using QR codes. Students can view their attendance records, while administrators can generate attendance reports.', 'Project Abstract\r\n\r\nThe Smart Student Attendance Management System is a web-based application designed to improve attendance monitoring in higher learning institutions. The system will automate attendance recording, reduce paperwork, improve accuracy and provide real-time attendance reports. It will use QR code technology to simplify attendance registration and provide students and lecturers with convenient access to attendance information.', 'Approved', '24RP04500', 'ICT', 'gilbert@gmail.com', '2026-12-10 06:43:03', '2026-12-10 06:49:25'),
(4, 'Smart Student Attendance Management System', 'Project Problems\r\n\r\nMany educational institutions still use manual attendance registers to record student attendance. This process consumes time, can lead to inaccurate records, and makes it difficult to generate attendance reports.', 'Project Solutions\r\n\r\nThe proposed system will provide a digital attendance management platform that allows lecturers to record student attendance electronically using QR codes. Students can view their attendance records, while administrators can generate attendance reports.', 'Project Abstract\r\n\r\nThe Smart Student Attendance Management System is a web-based application designed to improve attendance monitoring in higher learning institutions. The system will automate attendance recording, reduce paperwork, improve accuracy and provide real-time attendance reports. It will use QR code technology to simplify attendance registration and provide students and lecturers with convenient access to attendance information.', 'Approved', '25RP04991', 'ICT', 'gilbert@gmail.com', '2026-12-10 07:14:20', '2026-12-10 07:18:34'),
(5, 'Smart Student Attendance Management System', 'Project Problems\r\n\r\nMany educational institutions still use manual attendance registers to record student attendance. This process consumes time, can lead to inaccurate records, and makes it difficult to generate attendance reports.', 'Project Solutions\r\n\r\nThe proposed system will provide a digital attendance management platform that allows lecturers to record student attendance electronically using QR codes. Students can view their attendance records, while administrators can generate attendance reports.', 'Project Abstract\r\n\r\nThe Smart Student Attendance Management System is a web-based application designed to improve attendance monitoring in higher learning institutions. The system will automate attendance recording, reduce paperwork, improve accuracy and provide real-time attendance reports. It will use QR code technology to simplify attendance registration and provide students and lecturers with convenient access to attendance information.', 'Approved', '25RP04992', 'ICT', 'gilbert@gmail.com', '2026-12-10 07:25:21', '2026-12-10 07:35:56'),
(6, 'Online Student Attendance Management System', 'Many educational institutions record student attendance manually using paper registers. This process consumes time, causes errors, makes it difficult to track absenteeism, and delays attendance report generation.', 'The proposed system will provide a web-based platform that enables teachers to record student attendance electronically, administrators to monitor attendance, and management to generate attendance reports.', 'The Online Student Attendance Management System is a web-based application designed to improve attendance management in educational institutions. It replaces traditional paper-based attendance recording with a computerized solution that improves accuracy, efficiency, and accessibility of attendance information.', 'Approved', '24RP04993', 'ICT', 'gilbert@gmail.com', '2026-12-10 17:13:30', '2026-12-10 17:17:07'),
(7, 'Student Attendance Tracking System', 'chools experience difficulties monitoring student attendance because teachers use manual attendance registers. Finding student attendance records and preparing reports takes considerable time.', 'The system will allow teachers to record attendance digitally and enable school administrators to monitor student attendance records and generate reports.', 'The Digital Student Attendance Tracking System is developed to simplify attendance monitoring in schools. It provides electronic attendance recording, student attendance tracking, and automated report generation to reduce paperwork and improve institutional management.', 'Submitted', '25RP04993', 'ICT', NULL, '2026-12-10 17:22:52', '2026-12-10 17:22:52'),
(9, 'Online Student Attendance Management System', 'Many educational institutions record student attendance manually using paper registers. This process consumes time, causes errors, makes it difficult to track absenteeism, and delays attendance report generation.', 'The proposed system will provide a web-based platform that enables teachers to record student attendance electronically, administrators to monitor attendance, and management to generate attendance reports.', 'The Online Student Attendance Management System is a web-based application designed to improve attendance management in educational institutions. It replaces traditional paper-based attendance recording with a computerized solution that improves accuracy, efficiency, and accessibility of attendance information.', 'Submitted', '25RP04993', 'ICT', NULL, '2026-12-10 20:04:51', '2026-12-10 20:04:51'),
(13, 'Online Student Project Management System', 'Educational institutions experience difficulties monitoring student final year projects, assigning supervisors, tracking project progress, and identifying previously developed projects.', 'The system will provide project registration, project searching, supervisor assignment, project progress monitoring, and student-supervisor communication.', 'The Final Year Project Monitoring System aims to improve the management of academic projects by providing a centralized platform for students, supervisors, and academic management.', 'Rejected', '24RP04500', 'ICT', 'gilbert@gmail.com', '2026-12-10 21:50:13', '2026-12-10 21:57:36'),
(14, 'Smart Campus Water Storage and Automated Irrigation Monitoring System', 'Campus water tanks and demonstration gardens at RP Musanze College are currently checked manually by maintenance staff. Tank overflows, undetected pump failures, and delayed irrigation lead to water waste, higher electricity costs, and inconsistent moisture levels for practical agricultural plots.', 'Build an IoT-assisted web platform using ultrasonic tank-level sensors, soil moisture probes, and automated solenoid valves connected to a central dashboard. Staff receive instant low-level and leak alerts, monitor daily water consumption trends, and schedule or override irrigation zones remotely.', 'This project presents a real-time water storage and automated irrigation management system tailored for RP Musanze College. By combining low-cost microcontroller sensor nodes with a web monitoring dashboard, the system prevents tank overflow, automates garden watering based on soil moisture thresholds, and provides historical usage reports for campus facility planning.', 'Approved', '24RP04500', 'ICT', 'gilbert@gmail.com', '2026-12-11 16:23:40', '2026-12-11 16:27:00'),
(15, 'Digital Classroom Roll-Call and Learner Presence Tracking Portal', 'Lecturers spend valuable class time calling out paper registers, and manual attendance sheets are easily lost or altered, making it hard for academic staff to identify chronically absent students early.', 'Develop a web and mobile attendance portal where instructors record daily class presence using QR check-ins, automatically calculate attendance percentages per module, and flag students who fall below the minimum threshold.', 'The digital attendance portal replaces paper sign-in sheets with fast electronic check-ins and real-time reporting so lecturers and administrators can track student participation accurately across every semester.', 'Rejected', '25RP04991', 'ICT', 'gilbert@gmail.com', '2026-12-11 16:29:56', '2026-12-11 16:48:18');

-- --------------------------------------------------------

--
-- Table structure for table `student`
--

CREATE TABLE `student` (
  `studentRegNumber` varchar(30) NOT NULL,
  `studentFirstName` varchar(80) NOT NULL,
  `studentLastName` varchar(80) NOT NULL,
  `studentGender` varchar(30) NOT NULL,
  `studentEmail` varchar(190) NOT NULL,
  `studentPhoneNumber` varchar(30) NOT NULL,
  `passwordHash` varchar(255) NOT NULL,
  `optionCode` varchar(30) NOT NULL,
  `createdAt` datetime NOT NULL,
  `updatedAt` datetime NOT NULL,
  `profileImage` varchar(255) DEFAULT NULL,
  `departmentCode` varchar(30) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `student`
--

INSERT INTO `student` (`studentRegNumber`, `studentFirstName`, `studentLastName`, `studentGender`, `studentEmail`, `studentPhoneNumber`, `passwordHash`, `optionCode`, `createdAt`, `updatedAt`, `profileImage`, `departmentCode`) VALUES
('24RP04500', 'uwase', 'esther', 'Female', 'uwase@gmail.com', '0798849578', '3f850bd54dcef92a84f56f1f34cf97c1:2f9994aadc78ae1ddbf001ca362857a6ae09860e9e400e0d8561a217e128169275021252ef444ecc9e74c63ead5b5a026b1c47750aee414f4fcbfa783a3840c5', 'ICT', '2026-12-10 06:41:01', '2026-12-10 22:00:06', 'aee32dfe877c726c450201b6e4548714.jpg', NULL),
('24RP04991', 'MUHATURUKUNDO', 'Gilbert', 'male', 'gmuhaturukundo@gmail.com', '0798849526', 'c51e08aaffa49072eec1cf85cc6e3d98:fc20a930d77fce4a9503d39855bd8eb93d39dce79f6d6338d215e735f21e378e9f65e7bcbecf89abbc42235e9b656ab806246793cadb6c6365341f4f73d29cc7', 'ICT', '2026-12-09 14:45:53', '2026-12-09 14:45:53', NULL, NULL),
('24rp04992', 'jp', 'Uwizeyemana', 'M', 'jp@gmail.com', '0798849528', '0d643fafe5ce2ac5d8ef79798719edd8:3e16ceccb5393ef3fd237b1b68bd7752e0f9e835c59065996b41fefeb671a858ddbb4d7cc95eeedf3a936be96971a633f44fb9e7dec7c32cda2b0cb86db97044', 'ICT', '2026-12-09 15:08:12', '2026-12-09 15:08:12', NULL, NULL),
('24RP04993', 'mugabo', 'Eric', 'male', 'mugabo@gmail.com', '0785369786', 'cba636568f8c2cba382a03dff1af0c1f:38f1e20939d5dd0192b5d3dc07f14b8d9a542137ff67612bb7c4c6d0860c1d92708b69ffaabec60ae9537f5b20ce347a88900bc93fa5e3d367af925cc5f26fdd', 'ICT', '2026-12-10 17:11:27', '2026-12-10 17:11:27', NULL, NULL),
('24rp04995', 'KAMANA', 'Eric', 'Eric', 'kamana@gmail.com', '0798849562', 'a3bf52372cadb980112b5a9d801137eb:abc8f641d87c58dae678a93f72394125223a2e4a3dc677aac4deb37d5aafc0441c8b06b8b4bf621dd00f92bd443706dfc7a99fc66992031ed28ad4d758449681', 'ICT', '2026-12-10 06:33:01', '2026-12-10 06:33:01', NULL, NULL),
('24RP07281', 'gad', 'jean', 'male', 'jean@gmail.com', '0798849509', '602079e4b97d071d5f63a63dcf370fdf:d7c3d667a7df50164044973e575f431f9cf4aef5027cddc2ea8970c5ce0ed3ead4bad411fb77ad038348a4ecb846ea64c0aa5a3a1c5fb70e78ca5c7710afd6bf', 'ICT', '2026-12-09 15:46:34', '2026-12-09 15:46:34', NULL, NULL),
('25RP04991', 'nkaka', 'jovan', 'Female', 'jovan@gmail.com', '0798849566', '0945843d8133fad6efda673dfdf23da2:e96f70d668a25851967a0c480341e9054acafabc13af84784b9277cb3514648b0071b4953d3af508d5b11ec0ea3570c2a09cfba238d187c62d91a0ce9ccd1c9a', 'IT', '2026-12-10 07:08:11', '2026-12-11 16:50:13', 'f39ab1851e96deb23fcdec97a012fa24.jpg', 'ICT'),
('25RP04992', 'mutima', 'kkk', 'male', 'mutima@gmail.com', '0798849599', 'e26d11c561022f57a2949413f58319c8:506e7063e6b7da1582de8268ae98a969db72aadf038fe977920b6b165955a8d09f813fcf7c2d4ff3a20e82e6e4e3b4b848121401854f4146094b2ccc3e655ed2', 'ICT', '2026-12-10 07:23:55', '2026-12-10 07:23:55', NULL, NULL),
('25RP04993', 'muganzi', 'tom', 'male', 'tom@gmail.com', '0798849570', 'e960295e0a80835cb91c4aeb1f9dd829:b4d241e7c0294d3efc67dd847218a82670d3ec25542411303b0a7a6659b12328dd436f1361c1c47ae0856affeafbb61655a4c70453e5ebea1dfb369bf88f6771', 'ICT', '2026-12-10 17:21:31', '2026-12-10 17:21:31', NULL, NULL),
('45rp09223', 'emmy', 'turatsinze', 'Other', 'emmy@gmail.com', '07885469789', '6f9b4fc717c1ca282b2eae06910c27e0:0f8b858b8bd2d4f5d25d6daca6336f74f23e3a27137abce4c01ab1800bf6eff9889c6ab3f0ef04c7259228585d8be06f4126b485126179c1a235ea58020b1013', 'ICT', '2026-12-10 21:41:52', '2026-12-10 21:45:56', '02e59bb7b5a9d03692e8ce08404f49a2.png', NULL);

-- --------------------------------------------------------

--
-- Table structure for table `supervisor`
--

CREATE TABLE `supervisor` (
  `supervisorEmail` varchar(190) NOT NULL,
  `supervisorFirstName` varchar(80) NOT NULL,
  `supervisorLastName` varchar(80) NOT NULL,
  `supervisorPhoneNumber` varchar(30) NOT NULL,
  `projectCode` varchar(30) DEFAULT NULL,
  `passwordHash` varchar(255) NOT NULL,
  `createdAt` datetime NOT NULL,
  `updatedAt` datetime NOT NULL,
  `profileImage` varchar(255) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `supervisor`
--

INSERT INTO `supervisor` (`supervisorEmail`, `supervisorFirstName`, `supervisorLastName`, `supervisorPhoneNumber`, `projectCode`, `passwordHash`, `createdAt`, `updatedAt`, `profileImage`) VALUES
('gilbert@gmail.com', 'MUHATURUKUNDO', 'Gilbert', '0788998880', NULL, '72e13c6aa3cc771db76c246275829ed3:ed45a8782364523f450e84c4a135fe5eab6eb6b3088b7f5c42d48fae3d6e45decf3e658fa5057d176806e67cd19e9cb4f1984a1c28018c7457a8379ebfb42c60', '2026-12-10 06:46:25', '2026-12-11 16:16:08', 'f567f72407a93e74e058966709febeeb.jpg'),
('gmuhaturukundo@gmail.com', 'MUPE', 'Love', '0788998888', NULL, 'be56f9cee50bc035c8fb8f3e111e84b1:6333c22009eac7b814a3b24a2a66e6be8a211c1e09e44f2684bfddb1377206f1228d460435dda870de143d4b310b652c04a45361d0b3025fcb14404e124c48a4', '2026-12-09 15:52:28', '2026-12-09 15:52:28', NULL);

--
-- Indexes for dumped tables
--

--
-- Indexes for table `completedprojectsubmission`
--
ALTER TABLE `completedprojectsubmission`
  ADD PRIMARY KEY (`submissionId`),
  ADD UNIQUE KEY `projectCode` (`projectCode`),
  ADD UNIQUE KEY `proposalId` (`proposalId`),
  ADD KEY `studentRegNumber` (`studentRegNumber`),
  ADD KEY `optionCode` (`optionCode`);

--
-- Indexes for table `coordinator`
--
ALTER TABLE `coordinator`
  ADD PRIMARY KEY (`coordinatorEmail`);

--
-- Indexes for table `department`
--
ALTER TABLE `department`
  ADD PRIMARY KEY (`departmentCode`),
  ADD KEY `optionCode` (`optionCode`);

--
-- Indexes for table `message`
--
ALTER TABLE `message`
  ADD PRIMARY KEY (`messageId`),
  ADD KEY `proposalId` (`proposalId`);

--
-- Indexes for table `option`
--
ALTER TABLE `option`
  ADD PRIMARY KEY (`optionCode`);

--
-- Indexes for table `originalitycheck`
--
ALTER TABLE `originalitycheck`
  ADD PRIMARY KEY (`checkId`),
  ADD KEY `originality_check_proposal_created` (`proposalId`,`createdAt`),
  ADD KEY `originality_check_status_created` (`reviewStatus`,`createdAt`),
  ADD KEY `originality_check_proposal_id_created_at` (`proposalId`,`createdAt`),
  ADD KEY `originality_check_review_status_created_at` (`reviewStatus`,`createdAt`);

--
-- Indexes for table `originalitydecision`
--
ALTER TABLE `originalitydecision`
  ADD PRIMARY KEY (`decisionId`),
  ADD KEY `originality_decision_check_created` (`checkId`,`createdAt`),
  ADD KEY `originality_decision_check_id_created_at` (`checkId`,`createdAt`);

--
-- Indexes for table `originalitymatch`
--
ALTER TABLE `originalitymatch`
  ADD PRIMARY KEY (`matchId`),
  ADD UNIQUE KEY `originality_match_check_rank` (`checkId`,`rank`),
  ADD UNIQUE KEY `originality_match_check_id_rank` (`checkId`,`rank`);

--
-- Indexes for table `project`
--
ALTER TABLE `project`
  ADD PRIMARY KEY (`projectCode`),
  ADD KEY `optionCode` (`optionCode`);

--
-- Indexes for table `proposal`
--
ALTER TABLE `proposal`
  ADD PRIMARY KEY (`proposalId`),
  ADD KEY `studentRegNumber` (`studentRegNumber`),
  ADD KEY `optionCode` (`optionCode`),
  ADD KEY `supervisorEmail` (`supervisorEmail`);

--
-- Indexes for table `student`
--
ALTER TABLE `student`
  ADD PRIMARY KEY (`studentRegNumber`),
  ADD UNIQUE KEY `studentEmail` (`studentEmail`),
  ADD UNIQUE KEY `studentPhoneNumber` (`studentPhoneNumber`),
  ADD KEY `optionCode` (`optionCode`);

--
-- Indexes for table `supervisor`
--
ALTER TABLE `supervisor`
  ADD PRIMARY KEY (`supervisorEmail`),
  ADD KEY `projectCode` (`projectCode`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `completedprojectsubmission`
--
ALTER TABLE `completedprojectsubmission`
  MODIFY `submissionId` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `message`
--
ALTER TABLE `message`
  MODIFY `messageId` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=5;

--
-- AUTO_INCREMENT for table `originalitycheck`
--
ALTER TABLE `originalitycheck`
  MODIFY `checkId` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=11;

--
-- AUTO_INCREMENT for table `originalitydecision`
--
ALTER TABLE `originalitydecision`
  MODIFY `decisionId` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

--
-- AUTO_INCREMENT for table `originalitymatch`
--
ALTER TABLE `originalitymatch`
  MODIFY `matchId` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=51;

--
-- AUTO_INCREMENT for table `proposal`
--
ALTER TABLE `proposal`
  MODIFY `proposalId` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=16;

--
-- Constraints for dumped tables
--

--
-- Constraints for table `completedprojectsubmission`
--
ALTER TABLE `completedprojectsubmission`
  ADD CONSTRAINT `completedprojectsubmission_ibfk_1` FOREIGN KEY (`proposalId`) REFERENCES `proposal` (`proposalId`) ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT `completedprojectsubmission_ibfk_2` FOREIGN KEY (`studentRegNumber`) REFERENCES `student` (`studentRegNumber`) ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT `completedprojectsubmission_ibfk_3` FOREIGN KEY (`optionCode`) REFERENCES `option` (`optionCode`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Constraints for table `department`
--
ALTER TABLE `department`
  ADD CONSTRAINT `department_ibfk_1` FOREIGN KEY (`optionCode`) REFERENCES `option` (`optionCode`) ON DELETE NO ACTION ON UPDATE CASCADE;

--
-- Constraints for table `message`
--
ALTER TABLE `message`
  ADD CONSTRAINT `message_ibfk_1` FOREIGN KEY (`proposalId`) REFERENCES `proposal` (`proposalId`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Constraints for table `originalitycheck`
--
ALTER TABLE `originalitycheck`
  ADD CONSTRAINT `originality_check_proposal_fk` FOREIGN KEY (`proposalId`) REFERENCES `proposal` (`proposalId`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Constraints for table `originalitydecision`
--
ALTER TABLE `originalitydecision`
  ADD CONSTRAINT `originality_decision_check_fk` FOREIGN KEY (`checkId`) REFERENCES `originalitycheck` (`checkId`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Constraints for table `originalitymatch`
--
ALTER TABLE `originalitymatch`
  ADD CONSTRAINT `originality_match_check_fk` FOREIGN KEY (`checkId`) REFERENCES `originalitycheck` (`checkId`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Constraints for table `project`
--
ALTER TABLE `project`
  ADD CONSTRAINT `project_ibfk_1` FOREIGN KEY (`optionCode`) REFERENCES `option` (`optionCode`) ON DELETE NO ACTION ON UPDATE CASCADE;

--
-- Constraints for table `proposal`
--
ALTER TABLE `proposal`
  ADD CONSTRAINT `proposal_ibfk_1` FOREIGN KEY (`studentRegNumber`) REFERENCES `student` (`studentRegNumber`) ON DELETE NO ACTION ON UPDATE CASCADE,
  ADD CONSTRAINT `proposal_ibfk_2` FOREIGN KEY (`optionCode`) REFERENCES `option` (`optionCode`) ON DELETE NO ACTION ON UPDATE CASCADE,
  ADD CONSTRAINT `proposal_ibfk_3` FOREIGN KEY (`supervisorEmail`) REFERENCES `supervisor` (`supervisorEmail`) ON DELETE SET NULL ON UPDATE CASCADE;

--
-- Constraints for table `student`
--
ALTER TABLE `student`
  ADD CONSTRAINT `student_ibfk_1` FOREIGN KEY (`optionCode`) REFERENCES `option` (`optionCode`) ON DELETE NO ACTION ON UPDATE CASCADE;

--
-- Constraints for table `supervisor`
--
ALTER TABLE `supervisor`
  ADD CONSTRAINT `supervisor_ibfk_1` FOREIGN KEY (`projectCode`) REFERENCES `project` (`projectCode`) ON DELETE SET NULL ON UPDATE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
