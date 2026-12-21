-- ============================================================================
-- E-Commerce Platform – Database Management System (NexaMart)
-- Script 00: Create Isolated Oracle Schema / User in FREEPDB1
-- Run as SYSDBA: sqlplus / as sysdba @00_create_user.sql
-- ============================================================================

ALTER SESSION SET CONTAINER = FREEPDB1;

DECLARE
    v_count NUMBER;
BEGIN
    SELECT COUNT(*) INTO v_count FROM all_users WHERE username = 'ECOM_DBMS';
    IF v_count = 0 THEN
        EXECUTE IMMEDIATE 'CREATE USER ecom_dbms IDENTIFIED BY "EcomDbms#2026" DEFAULT TABLESPACE users TEMPORARY TABLESPACE temp QUOTA UNLIMITED ON users';
        DBMS_OUTPUT.PUT_LINE('Created user ECOM_DBMS.');
    ELSE
        EXECUTE IMMEDIATE 'ALTER USER ecom_dbms IDENTIFIED BY "EcomDbms#2026" QUOTA UNLIMITED ON users';
        DBMS_OUTPUT.PUT_LINE('User ECOM_DBMS already exists; ensured quota and password.');
    END IF;
    EXECUTE IMMEDIATE 'GRANT CREATE SESSION, CREATE TABLE, CREATE VIEW, CREATE SEQUENCE, CREATE PROCEDURE, CREATE TRIGGER TO ecom_dbms';
END;
/

EXIT;
