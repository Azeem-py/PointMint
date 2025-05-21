import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddAPIKeyToUser1747756593807 implements MigrationInterface {
  name = 'AddAPIKeyToUser1747756593807';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE "api_key" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), "revoke" boolean NOT NULL, CONSTRAINT "PK_b1bd840641b8acbaad89c3d8d11" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(`ALTER TABLE "users" ADD "aPIKeyId" uuid`);
    await queryRunner.query(
      `ALTER TABLE "users" ADD CONSTRAINT "UQ_e595573bb8977d77ea3fcdbb101" UNIQUE ("aPIKeyId")`,
    );
    await queryRunner.query(
      `ALTER TABLE "users" ADD CONSTRAINT "FK_e595573bb8977d77ea3fcdbb101" FOREIGN KEY ("aPIKeyId") REFERENCES "api_key"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "users" DROP CONSTRAINT "FK_e595573bb8977d77ea3fcdbb101"`,
    );
    await queryRunner.query(
      `ALTER TABLE "users" DROP CONSTRAINT "UQ_e595573bb8977d77ea3fcdbb101"`,
    );
    await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "aPIKeyId"`);
    await queryRunner.query(`DROP TABLE "api_key"`);
  }
}
