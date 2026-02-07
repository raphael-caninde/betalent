def class_codes(new_db_cursor, new_db_conn, old_db_cursor):
    new_db_cursor.execute("SELECT * FROM class_codes")
    class_codes = new_db_cursor.fetchall()

    if not class_codes:
        result = "imported"

        old_db_cursor.execute(
            "SELECT * FROM turma_codigo WHERE id_turma IN (select id from turma)"
        )
        class_codes = old_db_cursor.fetchall()

        sql = "INSERT INTO class_codes (class_id, type, code) VALUES (%s, %s, %s)"

        for class_code in class_codes:
            class_code_splited = class_code[3].split(",")

            if class_code_splited[0] != "":
                for class_code_unit in class_code_splited:
                    if class_code[2] == 1:
                        code_type = 2
                    elif class_code[2] == 2:
                        code_type = 3
                    elif class_code[2] == 3:
                        code_type = 4
                    elif class_code[2] == 4:
                        code_type = 1

                    var = (
                        class_code[1],
                        code_type,
                        class_code_unit.replace(" ", ""),
                    )
                    new_db_cursor.execute(sql, var)

        new_db_conn.commit()
    else:
        result = "nothing changed"
    return result
