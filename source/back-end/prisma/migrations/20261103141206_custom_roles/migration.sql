BEGIN TRY

BEGIN TRAN;

-- CreateTable
CREATE TABLE [dbo].[role_employee] (
    [id] INT NOT NULL IDENTITY(1,1),
    [employee_id] INT NOT NULL,
    [role_id] INT NOT NULL,
    [created_at] DATETIME2 NOT NULL CONSTRAINT [role_employee_created_at_df] DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT [role_employee_pkey] PRIMARY KEY CLUSTERED ([id])
);

-- CreateTable
CREATE TABLE [dbo].[role] (
    [id] INT NOT NULL IDENTITY(1,1),
    [name] NVARCHAR(50) NOT NULL,
    [created_at] DATETIME2 NOT NULL CONSTRAINT [role_created_at_df] DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT [role_pkey] PRIMARY KEY CLUSTERED ([id])
);

-- AddForeignKey
ALTER TABLE [dbo].[role_employee] ADD CONSTRAINT [role_employee_employee_id_fkey] FOREIGN KEY ([employee_id]) REFERENCES [dbo].[employee]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[role_employee] ADD CONSTRAINT [role_employee_role_id_fkey] FOREIGN KEY ([role_id]) REFERENCES [dbo].[role]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

COMMIT TRAN;

END TRY
BEGIN CATCH

IF @@TRANCOUNT > 0
BEGIN
    ROLLBACK TRAN;
END;
THROW

END CATCH
