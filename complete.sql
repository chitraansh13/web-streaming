-- =========== 1. CREATE DATABASE ===========
CREATE DATABASE IF NOT EXISTS streaming_service;
USE streaming_service;

-- =========== 2. CREATE TABLES ===========

-- User & Auth
CREATE TABLE Plan (
    PlanID INT PRIMARY KEY AUTO_INCREMENT,
    PlanName VARCHAR(50) NOT NULL,
    Cost DECIMAL(5, 2) NOT NULL,
    MaxResolution VARCHAR(20),
    MaxConcurrentStreams INT DEFAULT 1
);

CREATE TABLE User (
    UserID INT PRIMARY KEY AUTO_INCREMENT,
    Email VARCHAR(255) NOT NULL UNIQUE,
    PasswordHash VARCHAR(255) NOT NULL,
    Name VARCHAR(100),
    CountryCode CHAR(2),
    IsActive BOOLEAN DEFAULT TRUE,
    CreatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE Subscription (
    SubscriptionID INT PRIMARY KEY AUTO_INCREMENT,
    UserID INT NOT NULL,
    PlanID INT NOT NULL,
    StartDate TIMESTAMP NOT NULL,
    EndDate TIMESTAMP NOT NULL,
    Status VARCHAR(20) DEFAULT 'Active',
    FOREIGN KEY (UserID) REFERENCES User(UserID) ON DELETE CASCADE,
    FOREIGN KEY (PlanID) REFERENCES Plan(PlanID)
);

CREATE TABLE Device (
    DeviceID INT PRIMARY KEY AUTO_INCREMENT,
    UserID INT NOT NULL,
    DeviceType VARCHAR(50),
    OS VARCHAR(50),
    LastLogin TIMESTAMP,
    FOREIGN KEY (UserID) REFERENCES User(UserID) ON DELETE CASCADE
);

-- Media & Metadata
CREATE TABLE Media (
    MediaID INT PRIMARY KEY AUTO_INCREMENT,
    Title VARCHAR(255) NOT NULL,
    Synopsis TEXT,
    ReleaseYear INT,
    ParentalRating VARCHAR(10),
    MediaType ENUM('Movie', 'TVShow') NOT NULL,
    AverageRating DECIMAL(3, 1) DEFAULT 0.0 
);

CREATE TABLE Season (
    SeasonID INT PRIMARY KEY AUTO_INCREMENT,
    MediaID INT NOT NULL,
    SeasonNumber INT NOT NULL,
    Title VARCHAR(255),
    FOREIGN KEY (MediaID) REFERENCES Media(MediaID) ON DELETE CASCADE,
    UNIQUE(MediaID, SeasonNumber)
);

CREATE TABLE Episode (
    EpisodeID INT PRIMARY KEY AUTO_INCREMENT,
    MediaID INT NOT NULL,
    SeasonID INT,
    EpisodeNumber INT,
    Title VARCHAR(255) NOT NULL,
    DurationSeconds INT NOT NULL,
    StreamURL VARCHAR(1024),
    FOREIGN KEY (MediaID) REFERENCES Media(MediaID) ON DELETE CASCADE,
    FOREIGN KEY (SeasonID) REFERENCES Season(SeasonID) ON DELETE CASCADE
);

-- Media Relationships
CREATE TABLE Genre (
    GenreID INT PRIMARY KEY AUTO_INCREMENT,
    Name VARCHAR(50) NOT NULL UNIQUE
);

CREATE TABLE Language (
    LanguageID INT PRIMARY KEY AUTO_INCREMENT,
    Name VARCHAR(50) NOT NULL,
    LangCode CHAR(2) NOT NULL
);

CREATE TABLE Person (
    PersonID INT PRIMARY KEY AUTO_INCREMENT,
    Name VARCHAR(255) NOT NULL,
    Bio TEXT,
    Birthdate DATE,
    INDEX(Name)
);

CREATE TABLE ProductionStudio (
    StudioID INT PRIMARY KEY AUTO_INCREMENT,
    Name VARCHAR(255) NOT NULL UNIQUE
);

CREATE TABLE Role (
    RoleID INT PRIMARY KEY AUTO_INCREMENT,
    RoleName VARCHAR(50) NOT NULL UNIQUE
);

-- Junction Tables
CREATE TABLE MediaGenre (
    MediaID INT NOT NULL,
    GenreID INT NOT NULL,
    PRIMARY KEY (MediaID, GenreID),
    FOREIGN KEY (MediaID) REFERENCES Media(MediaID) ON DELETE CASCADE,
    FOREIGN KEY (GenreID) REFERENCES Genre(GenreID) ON DELETE CASCADE
);

CREATE TABLE MediaStudio (
    MediaID INT NOT NULL,
    StudioID INT NOT NULL,
    PRIMARY KEY (MediaID, StudioID),
    FOREIGN KEY (MediaID) REFERENCES Media(MediaID) ON DELETE CASCADE,
    FOREIGN KEY (StudioID) REFERENCES ProductionStudio(StudioID) ON DELETE CASCADE
);

CREATE TABLE MediaPersonRole (
    MediaPersonID INT PRIMARY KEY AUTO_INCREMENT,
    MediaID INT NOT NULL,
    PersonID INT NOT NULL,
    RoleID INT NOT NULL,
    FOREIGN KEY (MediaID) REFERENCES Media(MediaID) ON DELETE CASCADE,
    FOREIGN KEY (PersonID) REFERENCES Person(PersonID) ON DELETE CASCADE,
    FOREIGN KEY (RoleID) REFERENCES Role(RoleID) ON DELETE CASCADE,
    UNIQUE KEY(MediaID, PersonID, RoleID)
);

CREATE TABLE EpisodeAudio (
    EpisodeID INT NOT NULL,
    LanguageID INT NOT NULL,
    PRIMARY KEY (EpisodeID, LanguageID),
    FOREIGN KEY (EpisodeID) REFERENCES Episode(EpisodeID) ON DELETE CASCADE,
    FOREIGN KEY (LanguageID) REFERENCES Language(LanguageID)
);

CREATE TABLE EpisodeSubtitle (
    EpisodeID INT NOT NULL,
    LanguageID INT NOT NULL,
    PRIMARY KEY (EpisodeID, LanguageID),
    FOREIGN KEY (EpisodeID) REFERENCES Episode(EpisodeID) ON DELETE CASCADE,
    FOREIGN KEY (LanguageID) REFERENCES Language(LanguageID)
);

-- User Interaction
CREATE TABLE ViewHistory (
    HistoryID INT PRIMARY KEY AUTO_INCREMENT,
    UserID INT NOT NULL,
    EpisodeID INT NOT NULL,
    ProgressSeconds INT DEFAULT 0,
    LastWatched TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (UserID) REFERENCES User(UserID) ON DELETE CASCADE,
    FOREIGN KEY (EpisodeID) REFERENCES Episode(EpisodeID) ON DELETE CASCADE,
    UNIQUE(UserID, EpisodeID)
);

CREATE TABLE Rating (
    RatingID INT PRIMARY KEY AUTO_INCREMENT,
    UserID INT NOT NULL,
    MediaID INT NOT NULL,
    Score INT NOT NULL CHECK (Score >= 1 AND Score <= 5),
    ReviewText TEXT,
    CreatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (UserID) REFERENCES User(UserID) ON DELETE CASCADE,
    FOREIGN KEY (MediaID) REFERENCES Media(MediaID) ON DELETE CASCADE,
    UNIQUE(UserID, MediaID)
);

CREATE TABLE Watchlist (
    WatchlistID INT PRIMARY KEY AUTO_INCREMENT,
    UserID INT NOT NULL,
    MediaID INT NOT NULL,
    AddedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (UserID) REFERENCES User(UserID) ON DELETE CASCADE,
    FOREIGN KEY (MediaID) REFERENCES Media(MediaID) ON DELETE CASCADE,
    UNIQUE(UserID, MediaID)
);


-- =========== 3. INSERT SAMPLE DATA ===========

-- Lookups
INSERT INTO Plan (PlanName, Cost, MaxResolution, MaxConcurrentStreams) VALUES
('Basic', 9.99, '720p', 1), ('Standard', 15.49, '1080p', 2), ('Premium', 22.99, '4K', 4);

INSERT INTO Genre (Name) VALUES
('Action'), ('Comedy'), ('Drama'), ('Sci-Fi'), ('Thriller'), ('Documentary');

INSERT INTO Language (Name, LangCode) VALUES
('English', 'en'), ('Spanish', 'es'), ('French', 'fr');

INSERT INTO Role (RoleName) VALUES
('Actor'), ('Director'), ('Producer'), ('Writer');

INSERT INTO ProductionStudio (Name) VALUES
('Warner Bros.'), ('Legendary Pictures'), ('Paramount Pictures'), ('21 Laps Entertainment');

-- People
INSERT INTO Person (Name) VALUES
('Leonardo DiCaprio'), ('Joseph Gordon-Levitt'), ('Elliot Page'), ('Christopher Nolan'),
('Matthew McConaughey'), ('Anne Hathaway'), ('Jessica Chastain'), ('Martin Scorsese'),
('Mark Ruffalo'), ('Denis Villeneuve'), ('Timothée Chalamet'), ('Rebecca Ferguson'),
('Millie Bobby Brown'), ('Finn Wolfhard'), ('The Duffer Brothers');

-- Users (passwords are 'pass123' and 'hunter2', hashed with SHA256)
INSERT INTO User (Email, PasswordHash, Name, CountryCode) VALUES
('alice@example.com', 'a665a45920422f9d417e4867efdc4fb8a04a1f3fff1fa07e998e86f7f7a27ae3', 'Alice Smith', 'US'),
('bob@example.com', '65642880f0653289c897683935232f31a783318104870f7f70ef1f83e8783e40', 'Bob Johnson', 'CA');

-- Media
INSERT INTO Media (Title, Synopsis, ReleaseYear, ParentalRating, MediaType) VALUES
('Inception', 'A thief who steals information by entering people''s dreams...', 2010, 'PG-13', 'Movie'),
('Stranger Things', 'When a young boy vanishes, a small town uncovers a mystery...', 2016, 'TV-14', 'TVShow'),
('Interstellar', 'A team of explorers travels through a wormhole in space...', 2014, 'PG-13', 'Movie'),
('Shutter Island', 'In 1954, a U.S. Marshal investigates the disappearance of a murderer...', 2010, 'R', 'Movie'),
('Dune', 'Paul Atreides, a brilliant and gifted young man, must travel to...', 2021, 'PG-13', 'Movie');

-- Episodes/Seasons
INSERT INTO Season (MediaID, SeasonNumber, Title) VALUES (2, 1, 'Season 1');
INSERT INTO Episode (MediaID, SeasonID, EpisodeNumber, Title, DurationSeconds) VALUES
(1, NULL, 1, 'Inception', 8880),
(2, 1, 1, 'Chapter One: The Vanishing of Will Byers', 3060),
(2, 1, 2, 'Chapter Two: The Weirdo on Maple Street', 3300),
(3, NULL, 1, 'Interstellar', 10140),
(4, NULL, 1, 'Shutter Island', 8280),
(5, NULL, 1, 'Dune', 9300);

-- Links (Genres)
INSERT INTO MediaGenre (MediaID, GenreID) VALUES
(1, 1), (1, 4),
(2, 3), (2, 4),
(3, 3), (3, 4),
(4, 3), (4, 5),
(5, 3), (5, 4);

-- Links (Studios)
INSERT INTO MediaStudio (MediaID, StudioID) VALUES
(1, 1), (1, 2),
(2, 4),
(3, 2), (3, 3),
(4, 3),
(5, 1), (5, 2);

-- Links (People)
INSERT INTO MediaPersonRole (MediaID, PersonID, RoleID) VALUES
(1, 1, 1), (1, 2, 1), (1, 3, 1), (1, 4, 2), (1, 4, 4),
(2, 15, 2), (2, 13, 1), (2, 14, 1),
(3, 4, 2), (3, 5, 1), (3, 6, 1), (3, 7, 1),
(4, 8, 2), (4, 1, 1), (4, 9, 1),
(5, 10, 2), (5, 11, 1), (5, 12, 1);

-- User Activity
INSERT INTO Subscription (UserID, PlanID, StartDate, EndDate, Status) VALUES
(1, 3, NOW(), '2026-10-31 00:00:00', 'Active'),
(2, 1, NOW(), '2024-10-31 00:00:00', 'Expired');

INSERT INTO Watchlist (UserID, MediaID) VALUES (1, 2);

INSERT INTO Rating (UserID, MediaID, Score, ReviewText) VALUES
(1, 1, 5, 'Mind-bending! One of the best movies ever.');

INSERT INTO ViewHistory (UserID, EpisodeID, ProgressSeconds) VALUES
(1, 1, 1800);


-- =========== 4. CREATE TRIGGERS ===========
DELIMITER $$
CREATE TRIGGER trg_AfterRatingInsert
AFTER INSERT ON Rating
FOR EACH ROW
BEGIN
    UPDATE Media
    SET AverageRating = (SELECT AVG(Score) FROM Rating WHERE MediaID = NEW.MediaID)
    WHERE MediaID = NEW.MediaID;
END$$

CREATE TRIGGER trg_AfterRatingUpdate
AFTER UPDATE ON Rating
FOR EACH ROW
BEGIN
    UPDATE Media
    SET AverageRating = (SELECT AVG(Score) FROM Rating WHERE MediaID = NEW.MediaID)
    WHERE MediaID = NEW.MediaID;
END$$

CREATE TRIGGER trg_AfterRatingDelete
AFTER DELETE ON Rating
FOR EACH ROW
BEGIN
    UPDATE Media
    SET AverageRating = (SELECT AVG(Score) FROM Rating WHERE MediaID = OLD.MediaID)
    WHERE MediaID = OLD.MediaID;
END$$
DELIMITER ;

-- Manually update ratings for pre-inserted data
UPDATE Media
SET AverageRating = (SELECT AVG(Score) FROM Rating WHERE MediaID = 1)
WHERE MediaID = 1;


-- =========== 5. CREATE FUNCTIONS ===========
DELIMITER $$
CREATE FUNCTION fn_CheckSubscriptionActive(
    p_UserID INT
)
RETURNS BOOLEAN
DETERMINISTIC
READS SQL DATA
BEGIN
    DECLARE v_ActiveStatus BOOLEAN DEFAULT FALSE;
    DECLARE v_SubCount INT;

    SELECT COUNT(*)
    INTO v_SubCount
    FROM Subscription
    WHERE UserID = p_UserID
      AND Status = 'Active'
      AND EndDate > NOW();

    IF v_SubCount > 0 THEN
        SET v_ActiveStatus = TRUE;
    END IF;

    RETURN v_ActiveStatus;
END$$
DELIMITER ;


-- =========== 6. CREATE VIEWS ===========
CREATE VIEW v_WatchableContent AS
SELECT
    e.EpisodeID,
    e.MediaID,
    m.Title AS MediaTitle,
    m.MediaType,
    s.SeasonNumber,
    e.EpisodeNumber,
    e.Title AS EpisodeTitle,
    e.DurationSeconds
FROM Episode e
JOIN Media m ON e.MediaID = m.MediaID
LEFT JOIN Season s ON e.SeasonID = s.SeasonID
ORDER BY
    m.Title,
    s.SeasonNumber,
    e.EpisodeNumber;


-- =========== 7. CREATE STORED PROCEDURES ===========
DELIMITER $$

-- Procedure: Record Watch Progress
CREATE PROCEDURE sp_RecordWatchProgress(
    IN p_UserID INT,
    IN p_EpisodeID INT,
    IN p_ProgressSeconds INT
)
BEGIN
    INSERT INTO ViewHistory (UserID, EpisodeID, ProgressSeconds)
    VALUES (p_UserID, p_EpisodeID, p_ProgressSeconds)
    ON DUPLICATE KEY UPDATE
        ProgressSeconds = p_ProgressSeconds,
        LastWatched = CURRENT_TIMESTAMP;
END$$

-- Procedure: Get Recommendations (Final CTE Version)
CREATE PROCEDURE sp_GetRecommendationsForUser(
    IN p_UserID INT
)
BEGIN
    WITH
    UserFavoriteMedia AS (
        SELECT MediaID
        FROM Rating
        WHERE UserID = p_UserID AND Score >= 4
    ),
    UserPreferredEntities AS (
        (SELECT 'Genre' AS EntityType, mg.GenreID AS EntityID
        FROM MediaGenre mg
        JOIN UserFavoriteMedia ufm ON mg.MediaID = ufm.MediaID
        GROUP BY mg.GenreID)
        UNION
        (SELECT 'Director' AS EntityType, mpr.PersonID AS EntityID
        FROM MediaPersonRole mpr
        JOIN Role r ON mpr.RoleID = r.RoleID
        JOIN UserFavoriteMedia ufm ON mpr.MediaID = ufm.MediaID
        WHERE r.RoleName = 'Director'
        GROUP BY mpr.PersonID)
        UNION
        (SELECT 'Actor' AS EntityType, mpr.PersonID AS EntityID
        FROM MediaPersonRole mpr
        JOIN Role r ON mpr.RoleID = r.RoleID
        JOIN UserFavoriteMedia ufm ON mpr.MediaID = ufm.MediaID
        WHERE r.RoleName = 'Actor'
        GROUP BY mpr.PersonID)
    )
    SELECT
        m.MediaID,
        m.Title,
        m.Synopsis,
        m.AverageRating,
        (
            10 * (SELECT COUNT(DISTINCT mpr.PersonID)
                 FROM MediaPersonRole mpr JOIN Role r ON mpr.RoleID = r.RoleID
                 WHERE mpr.MediaID = m.MediaID AND r.RoleName = 'Director'
                 AND mpr.PersonID IN (SELECT EntityID FROM UserPreferredEntities WHERE EntityType = 'Director'))
            +
            5 * (SELECT COUNT(DISTINCT mpr.PersonID)
                 FROM MediaPersonRole mpr JOIN Role r ON mpr.RoleID = r.RoleID
                 WHERE mpr.MediaID = m.MediaID AND r.RoleName = 'Actor'
                 AND mpr.PersonID IN (SELECT EntityID FROM UserPreferredEntities WHERE EntityType = 'Actor'))
            +
            1 * (SELECT COUNT(DISTINCT mg.GenreID)
                 FROM MediaGenre mg
                 WHERE mg.MediaID = m.MediaID
                 AND mg.GenreID IN (SELECT EntityID FROM UserPreferredEntities WHERE EntityType = 'Genre'))
        ) AS RelevanceScore
    FROM Media m
    WHERE
        m.MediaID NOT IN (SELECT MediaID FROM Rating WHERE UserID = p_UserID)
        AND m.MediaID NOT IN (SELECT MediaID FROM Watchlist WHERE UserID = p_UserID)
        AND (
            EXISTS (SELECT 1 FROM MediaGenre mg WHERE mg.MediaID = m.MediaID
                    AND mg.GenreID IN (SELECT EntityID FROM UserPreferredEntities WHERE EntityType = 'Genre'))
            OR
            EXISTS (SELECT 1 FROM MediaPersonRole mpr JOIN Role r ON mpr.RoleID = r.RoleID
                    WHERE mpr.MediaID = m.MediaID AND r.RoleName = 'Director'
                    AND mpr.PersonID IN (SELECT EntityID FROM UserPreferredEntities WHERE EntityType = 'Director'))
            OR
            EXISTS (SELECT 1 FROM MediaPersonRole mpr JOIN Role r ON mpr.RoleID = r.RoleID
                    WHERE mpr.MediaID = m.MediaID AND r.RoleName = 'Actor'
                    AND mpr.PersonID IN (SELECT EntityID FROM UserPreferredEntities WHERE EntityType = 'Actor'))
        )
    ORDER BY RelevanceScore DESC, m.AverageRating DESC
    LIMIT 10;
END$$

-- Procedure: Smart Search
CREATE PROCEDURE sp_Search(
    IN p_SearchTerm VARCHAR(255)
)
BEGIN
    SET @p_SearchTerm = CONCAT('%', p_SearchTerm, '%');
    (
        SELECT 'Media' AS ResultType, MediaID AS ResultID, Title AS ResultName
        FROM Media WHERE Title LIKE @p_SearchTerm LIMIT 5
    )
    UNION
    (
        SELECT 'Person' AS ResultType, PersonID AS ResultID, Name AS ResultName
        FROM Person WHERE Name LIKE @p_SearchTerm LIMIT 5
    )
    UNION
    (
        SELECT 'Studio' AS ResultType, StudioID AS ResultID, Name AS ResultName
        FROM ProductionStudio WHERE Name LIKE @p_SearchTerm LIMIT 5
    );
END$$

-- Procedure: Register User
CREATE PROCEDURE sp_RegisterUser(
    IN p_Name VARCHAR(100),
    IN p_Email VARCHAR(255),
    IN p_Password VARCHAR(255)
)
BEGIN
    DECLARE v_PasswordHash VARCHAR(255);
    SET v_PasswordHash = SHA2(p_Password, 256);

    INSERT INTO User (Name, Email, PasswordHash, IsActive, CreatedAt)
    VALUES (p_Name, p_Email, v_PasswordHash, TRUE, NOW());

    SELECT LAST_INSERT_ID() AS UserID;
END$$

-- Procedure: Login User
CREATE PROCEDURE sp_LoginUser(
    IN p_Email VARCHAR(255)
)
BEGIN
    SELECT 
        UserID, 
        Email, 
        Name,
        PasswordHash
    FROM User
    WHERE Email = p_Email AND IsActive = TRUE;
END$$

DELIMITER ;
