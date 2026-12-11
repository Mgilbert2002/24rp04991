CREATE TABLE IF NOT EXISTS `OriginalityCheck` (
  `checkId` INT NOT NULL AUTO_INCREMENT,
  `proposalId` INT NOT NULL,
  `candidateTitle` VARCHAR(180) NOT NULL,
  `candidateProblem` TEXT NOT NULL,
  `candidateSolution` TEXT NOT NULL,
  `candidateAbstract` TEXT NOT NULL,
  `titleSimilarity` DECIMAL(5,2) NOT NULL DEFAULT 0.00,
  `problemSimilarity` DECIMAL(5,2) NOT NULL DEFAULT 0.00,
  `solutionSimilarity` DECIMAL(5,2) NOT NULL DEFAULT 0.00,
  `abstractSimilarity` DECIMAL(5,2) NOT NULL DEFAULT 0.00,
  `overallSimilarity` DECIMAL(5,2) NOT NULL DEFAULT 0.00,
  `similarityBand` ENUM('Low similarity', 'Additional review', 'High similarity', 'Very high similarity') NOT NULL,
  `reviewStatus` ENUM('Not required', 'Pending', 'Cleared', 'Rejected', 'Superseded') NOT NULL,
  `checkedAt` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `createdAt` DATETIME NOT NULL,
  `updatedAt` DATETIME NOT NULL,
  PRIMARY KEY (`checkId`),
  KEY `originality_check_proposal_created` (`proposalId`, `createdAt`),
  KEY `originality_check_status_created` (`reviewStatus`, `createdAt`),
  CONSTRAINT `originality_check_proposal_fk`
    FOREIGN KEY (`proposalId`) REFERENCES `Proposal` (`proposalId`)
    ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `OriginalityMatch` (
  `matchId` INT NOT NULL AUTO_INCREMENT,
  `checkId` INT NOT NULL,
  `rank` INT NOT NULL,
  `sourceType` ENUM('Proposal', 'Project', 'CompletedProjectSubmission') NOT NULL,
  `matchedProposalId` INT NULL,
  `matchedProjectCode` VARCHAR(30) NULL,
  `matchedSubmissionId` INT NULL,
  `matchedTitle` VARCHAR(180) NOT NULL,
  `matchedProblem` TEXT NOT NULL,
  `matchedSolution` TEXT NOT NULL,
  `matchedAbstract` TEXT NOT NULL,
  `titleSimilarity` DECIMAL(5,2) NOT NULL,
  `problemSimilarity` DECIMAL(5,2) NOT NULL,
  `solutionSimilarity` DECIMAL(5,2) NOT NULL,
  `abstractSimilarity` DECIMAL(5,2) NOT NULL,
  `overallSimilarity` DECIMAL(5,2) NOT NULL,
  `createdAt` DATETIME NOT NULL,
  `updatedAt` DATETIME NOT NULL,
  PRIMARY KEY (`matchId`),
  UNIQUE KEY `originality_match_check_rank` (`checkId`, `rank`),
  CONSTRAINT `originality_match_check_fk`
    FOREIGN KEY (`checkId`) REFERENCES `OriginalityCheck` (`checkId`)
    ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `OriginalityDecision` (
  `decisionId` INT NOT NULL AUTO_INCREMENT,
  `checkId` INT NOT NULL,
  `reviewerEmail` VARCHAR(190) NOT NULL,
  `decision` ENUM('Cleared as original', 'Rejected as duplicate') NOT NULL,
  `comments` TEXT NOT NULL,
  `createdAt` DATETIME NOT NULL,
  `updatedAt` DATETIME NOT NULL,
  PRIMARY KEY (`decisionId`),
  KEY `originality_decision_check_created` (`checkId`, `createdAt`),
  CONSTRAINT `originality_decision_check_fk`
    FOREIGN KEY (`checkId`) REFERENCES `OriginalityCheck` (`checkId`)
    ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
