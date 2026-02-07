def class_modules(new_db_cursor, new_db_conn, old_db_cursor):
    new_db_cursor.execute("SELECT * FROM class_modules")
    class_modules = new_db_cursor.fetchall()

    if not class_modules:
        result = "imported"

        old_db_cursor.execute(
            "SELECT * FROM modulo_turma WHERE id_modulo IN (select id from modulo) AND id_turma IN (select id from turma)"
        )
        class_modules = old_db_cursor.fetchall()

        sql = "INSERT INTO class_modules (id, module_id, class_id) VALUES (%s, %s, %s)"

        for class_module in class_modules:
            var = (
                class_module[0],
                class_module[1],
                class_module[2],
            )
            new_db_cursor.execute(sql, var)
        new_db_conn.commit()
    else:
        result = "nothing changed"
    return result
