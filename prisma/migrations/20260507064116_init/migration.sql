BEGIN TRY

BEGIN TRAN;

-- CreateTable
CREATE TABLE [dbo].[User] (
    [id] INT NOT NULL IDENTITY(1,1),
    [name] NVARCHAR(120) NOT NULL,
    [email] NVARCHAR(255) NOT NULL,
    [password] NVARCHAR(255) NOT NULL,
    [role] NVARCHAR(20) NOT NULL CONSTRAINT [User_role_df] DEFAULT 'USER',
    [createdAt] DATETIME2 NOT NULL CONSTRAINT [User_createdAt_df] DEFAULT CURRENT_TIMESTAMP,
    [updatedAt] DATETIME2 NOT NULL,
    CONSTRAINT [User_pkey] PRIMARY KEY CLUSTERED ([id]),
    CONSTRAINT [User_email_key] UNIQUE NONCLUSTERED ([email])
);

-- CreateTable
CREATE TABLE [dbo].[Movie] (
    [id] INT NOT NULL IDENTITY(1,1),
    [title] NVARCHAR(255) NOT NULL,
    [description] NVARCHAR(max) NOT NULL,
    [posterUrl] NVARCHAR(512) NOT NULL,
    [releaseYear] INT NOT NULL,
    [durationMinutes] INT NOT NULL,
    [country] NVARCHAR(120) NOT NULL,
    [language] NVARCHAR(120) NOT NULL,
    [director] NVARCHAR(120) NOT NULL,
    [createdAt] DATETIME2 NOT NULL CONSTRAINT [Movie_createdAt_df] DEFAULT CURRENT_TIMESTAMP,
    [updatedAt] DATETIME2 NOT NULL,
    CONSTRAINT [Movie_pkey] PRIMARY KEY CLUSTERED ([id])
);

-- CreateTable
CREATE TABLE [dbo].[Genre] (
    [id] INT NOT NULL IDENTITY(1,1),
    [name] NVARCHAR(80) NOT NULL,
    CONSTRAINT [Genre_pkey] PRIMARY KEY CLUSTERED ([id]),
    CONSTRAINT [Genre_name_key] UNIQUE NONCLUSTERED ([name])
);

-- CreateTable
CREATE TABLE [dbo].[MovieGenre] (
    [movieId] INT NOT NULL,
    [genreId] INT NOT NULL,
    CONSTRAINT [MovieGenre_pkey] PRIMARY KEY CLUSTERED ([movieId],[genreId])
);

-- CreateTable
CREATE TABLE [dbo].[Actor] (
    [id] INT NOT NULL IDENTITY(1,1),
    [name] NVARCHAR(120) NOT NULL,
    [imageUrl] NVARCHAR(512),
    CONSTRAINT [Actor_pkey] PRIMARY KEY CLUSTERED ([id]),
    CONSTRAINT [Actor_name_key] UNIQUE NONCLUSTERED ([name])
);

-- CreateTable
CREATE TABLE [dbo].[MovieActor] (
    [movieId] INT NOT NULL,
    [actorId] INT NOT NULL,
    CONSTRAINT [MovieActor_pkey] PRIMARY KEY CLUSTERED ([movieId],[actorId])
);

-- CreateTable
CREATE TABLE [dbo].[Rating] (
    [id] INT NOT NULL IDENTITY(1,1),
    [value] INT NOT NULL,
    [userId] INT NOT NULL,
    [movieId] INT NOT NULL,
    [createdAt] DATETIME2 NOT NULL CONSTRAINT [Rating_createdAt_df] DEFAULT CURRENT_TIMESTAMP,
    [updatedAt] DATETIME2 NOT NULL,
    CONSTRAINT [Rating_pkey] PRIMARY KEY CLUSTERED ([id]),
    CONSTRAINT [Rating_userId_movieId_key] UNIQUE NONCLUSTERED ([userId],[movieId])
);

-- CreateTable
CREATE TABLE [dbo].[Review] (
    [id] INT NOT NULL IDENTITY(1,1),
    [content] NVARCHAR(max) NOT NULL,
    [userId] INT NOT NULL,
    [movieId] INT NOT NULL,
    [createdAt] DATETIME2 NOT NULL CONSTRAINT [Review_createdAt_df] DEFAULT CURRENT_TIMESTAMP,
    [updatedAt] DATETIME2 NOT NULL,
    CONSTRAINT [Review_pkey] PRIMARY KEY CLUSTERED ([id])
);

-- CreateTable
CREATE TABLE [dbo].[Watchlist] (
    [id] INT NOT NULL IDENTITY(1,1),
    [userId] INT NOT NULL,
    [movieId] INT NOT NULL,
    [createdAt] DATETIME2 NOT NULL CONSTRAINT [Watchlist_createdAt_df] DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT [Watchlist_pkey] PRIMARY KEY CLUSTERED ([id]),
    CONSTRAINT [Watchlist_userId_movieId_key] UNIQUE NONCLUSTERED ([userId],[movieId])
);

-- CreateIndex
CREATE NONCLUSTERED INDEX [MovieGenre_genreId_idx] ON [dbo].[MovieGenre]([genreId]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [MovieActor_actorId_idx] ON [dbo].[MovieActor]([actorId]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [Rating_movieId_idx] ON [dbo].[Rating]([movieId]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [Review_movieId_idx] ON [dbo].[Review]([movieId]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [Watchlist_movieId_idx] ON [dbo].[Watchlist]([movieId]);

-- AddForeignKey
ALTER TABLE [dbo].[MovieGenre] ADD CONSTRAINT [MovieGenre_movieId_fkey] FOREIGN KEY ([movieId]) REFERENCES [dbo].[Movie]([id]) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE [dbo].[MovieGenre] ADD CONSTRAINT [MovieGenre_genreId_fkey] FOREIGN KEY ([genreId]) REFERENCES [dbo].[Genre]([id]) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE [dbo].[MovieActor] ADD CONSTRAINT [MovieActor_movieId_fkey] FOREIGN KEY ([movieId]) REFERENCES [dbo].[Movie]([id]) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE [dbo].[MovieActor] ADD CONSTRAINT [MovieActor_actorId_fkey] FOREIGN KEY ([actorId]) REFERENCES [dbo].[Actor]([id]) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE [dbo].[Rating] ADD CONSTRAINT [Rating_userId_fkey] FOREIGN KEY ([userId]) REFERENCES [dbo].[User]([id]) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE [dbo].[Rating] ADD CONSTRAINT [Rating_movieId_fkey] FOREIGN KEY ([movieId]) REFERENCES [dbo].[Movie]([id]) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE [dbo].[Review] ADD CONSTRAINT [Review_userId_fkey] FOREIGN KEY ([userId]) REFERENCES [dbo].[User]([id]) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE [dbo].[Review] ADD CONSTRAINT [Review_movieId_fkey] FOREIGN KEY ([movieId]) REFERENCES [dbo].[Movie]([id]) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE [dbo].[Watchlist] ADD CONSTRAINT [Watchlist_userId_fkey] FOREIGN KEY ([userId]) REFERENCES [dbo].[User]([id]) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE [dbo].[Watchlist] ADD CONSTRAINT [Watchlist_movieId_fkey] FOREIGN KEY ([movieId]) REFERENCES [dbo].[Movie]([id]) ON DELETE CASCADE ON UPDATE CASCADE;

COMMIT TRAN;

END TRY
BEGIN CATCH

IF @@TRANCOUNT > 0
BEGIN
    ROLLBACK TRAN;
END;
THROW

END CATCH
