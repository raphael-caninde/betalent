import mysql.connector
import json
import sys
import os
from dotenv import load_dotenv
from functions.classes import classes
from functions.filters import filters
from functions.disciplines import disciplines
from functions.matters import matters
from functions.submatters import submatters
from functions.questions import questions
from functions.question_tags import question_tags
from functions.question_filters import question_filters
from functions.modules import modules
from functions.contents import contents
from functions.libraries import libraries
from functions.content_files import content_files
from functions.library_files import library_files
from functions.class_modules import class_modules
from functions.mock_categories import mock_categories
from functions.mock_exams import mock_exams
from functions.mock_questions import mock_questions
from functions.class_mocks import class_mocks
from functions.class_codes import class_codes
from functions.clients import clients
from functions.clientswnocpf import clientswnocpf

load_dotenv()

host = os.getenv("MYSQL_HOST")
usr = os.getenv("MYSQL_USER_ROOT")
passw = os.getenv("MYSQL_PASSWORD_ROOT")
db = os.getenv("MYSQL_DB_NAME")

host_legacy = os.getenv("MYSQL_HOST_OLD")
usr_legacy = os.getenv("MYSQL_USER_OLD_ROOT")
passw_legacy = os.getenv("MYSQL_PASSWORD_OLD_ROOT")
db_legacy = os.getenv("MYSQL_DB_NAME_OLD")

dlsv1 = mysql.connector.connect(
    host=host_legacy, user=usr_legacy, password=passw_legacy, database=db_legacy
)
cursor_db_v1 = dlsv1.cursor()

# DATABASE CHARSET: UTF8MB4
# DATABASE COLLATION: UTF8MB4_GENERAL_CI

dlsv2 = mysql.connector.connect(host=host, user=usr, password=passw, database=db)
cursor_db_v2 = dlsv2.cursor()

result = {"arguments": sys.argv}

cursor_db_v1.execute(
    "SET GLOBAL sql_mode=(SELECT REPLACE(@@sql_mode,'ONLY_FULL_GROUP_BY',''));"
)

dlsv1.commit()

################ CLIENTS W/NO CPF ################

if len(sys.argv) == 1 or "clientswnocpf" in sys.argv:
    result["clientswnocpf"] = clientswnocpf(cursor_db_v2, dlsv2, cursor_db_v1)

#################### CLIENTS ####################

if len(sys.argv) == 1 or "clients" in sys.argv:
    result["clients"] = clients(cursor_db_v2, dlsv2, cursor_db_v1)

#################### FILTERS ####################

if len(sys.argv) == 1 or "filters" in sys.argv:
    result["filters"] = filters(cursor_db_v2, dlsv2, cursor_db_v1)

################## DISCIPLINE ##################

if len(sys.argv) == 1 or "disciplines" in sys.argv:
    result["disciplines"] = disciplines(cursor_db_v2, dlsv2, cursor_db_v1)

#################### MATTER ####################

if len(sys.argv) == 1 or "matters" in sys.argv:
    result["matters"] = matters(cursor_db_v2, dlsv2, cursor_db_v1)

################### SUBMATTER ###################

if len(sys.argv) == 1 or "submatters" in sys.argv:
    result["submatters"] = submatters(cursor_db_v2, dlsv2, cursor_db_v1)

################### QUESTIONS ###################

if len(sys.argv) == 1 or "questions" in sys.argv:
    result["questions"] = questions(cursor_db_v2, dlsv2, cursor_db_v1)

################# QUESTION TAGs #################

if len(sys.argv) == 1 or "question_tags" in sys.argv:
    result["question_tags"] = question_tags(cursor_db_v2, dlsv2, cursor_db_v1)

############### QUESTION FILTERS ###############

if len(sys.argv) == 1 or "question_filters" in sys.argv:
    result["question_filters"] = question_filters(cursor_db_v2, dlsv2, cursor_db_v1)

#################### CLASSES ####################

if len(sys.argv) == 1 or "classes" in sys.argv:
    result["classes"] = classes(cursor_db_v2, dlsv2, cursor_db_v1)

#################### MODULES ####################

if len(sys.argv) == 1 or "modules" in sys.argv:
    result["modules"] = modules(cursor_db_v2, dlsv2, cursor_db_v1)

################### CONTENTS ###################

if len(sys.argv) == 1 or "content" in sys.argv:
    result["contents"] = contents(cursor_db_v2, dlsv2, cursor_db_v1)

################### LIBRARIES ###################

if len(sys.argv) == 1 or "libraries" in sys.argv:
    result["libraries"] = libraries(cursor_db_v2, dlsv2, cursor_db_v1)

################# LIBRARY FILES #################

if len(sys.argv) == 1 or "library_files" in sys.argv:
    result["library_files"] = library_files(cursor_db_v2, dlsv2, cursor_db_v1)

############### CONTENT FILES ###############

if len(sys.argv) == 1 or "content_files" in sys.argv:
    result["content_files"] = content_files(cursor_db_v2, dlsv2, cursor_db_v1)

################# CLASS MODULES #################

if len(sys.argv) == 1 or "class_modules" in sys.argv:
    result["class_modules"] = class_modules(cursor_db_v2, dlsv2, cursor_db_v1)

################ MOCK CATEGORIES ################

if len(sys.argv) == 1 or "mock_categories" in sys.argv:
    result["mock_categories"] = mock_categories(cursor_db_v2, dlsv2, cursor_db_v1)

##################### MOCKS #####################

if len(sys.argv) == 1 or "mock_exams" in sys.argv:
    result["mock_exams"] = mock_exams(cursor_db_v2, dlsv2, cursor_db_v1)

################ MOCK QUESTIONS ################

if len(sys.argv) == 1 or "mock_questions" in sys.argv:
    result["mock_questions"] = mock_questions(cursor_db_v2, dlsv2, cursor_db_v1)

################## CLASS MOCKS ##################

if len(sys.argv) == 1 or "class_mocks" in sys.argv:
    result["class_mocks"] = class_mocks(cursor_db_v2, dlsv2, cursor_db_v1)

################## CLASS CODES ##################

if len(sys.argv) == 1 or "class_codes" in sys.argv:
    result["class_codes"] = class_codes(cursor_db_v2, dlsv2, cursor_db_v1)

result["status"] = "completed"

print(json.dumps(result), end="")
