def libraries(new_db_cursor, new_db_conn, old_db_cursor):
    new_db_cursor.execute("SELECT * FROM libraries")
    libraries = new_db_cursor.fetchall()

    if not libraries:
        result = "imported"

        old_db_cursor.execute("SELECT * FROM biblioteca")
        libraries = old_db_cursor.fetchall()

        sql = "INSERT INTO libraries (id, name) VALUES (%s, %s)"

        for librarie in libraries:
            var = (
                librarie[0],
                librarie[1],
            )
            new_db_cursor.execute(sql, var)
        new_db_conn.commit()
    else:
        result = "nothing changed"
    return result
