def disciplines(new_db_cursor, new_db_conn, old_db_cursor):
    new_db_cursor.execute("SELECT * FROM disciplines")
    disciplines = new_db_cursor.fetchall()

    if not disciplines:
        result = "imported"

        old_db_cursor.execute("SELECT * FROM disciplina")
        disciplines = old_db_cursor.fetchall()

        sql = "INSERT INTO disciplines (id, name, position) VALUES (%s, %s, %s)"

        for i, discipline in zip(range(1, len(disciplines) + 1), disciplines):
            var = (discipline[0], discipline[1], i)
            new_db_cursor.execute(sql, var)
        new_db_conn.commit()
    else:
        result = "nothing changed"
    return result
