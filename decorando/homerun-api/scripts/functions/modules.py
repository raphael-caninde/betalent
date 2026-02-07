def modules(new_db_cursor, new_db_conn, old_db_cursor):
    new_db_cursor.execute("SELECT * FROM modules")
    modules = new_db_cursor.fetchall()

    if not modules:
        result = "imported"

        old_db_cursor.execute("SELECT * FROM modulo")
        modules = old_db_cursor.fetchall()

        sql = "INSERT INTO modules (id, name, is_free, url) VALUES (%s, %s, %s, %s)"

        for module in modules:
            var = (
                module[0],
                module[1],
                module[2],
                module[3],
            )
            new_db_cursor.execute(sql, var)
        new_db_conn.commit()
    else:
        result = "nothing changed"
    return result
