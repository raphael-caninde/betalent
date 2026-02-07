def matters(new_db_cursor, new_db_conn, old_db_cursor):
    new_db_cursor.execute("SELECT * FROM matters")
    matters = new_db_cursor.fetchall()

    if not matters:
        result = "imported"

        old_db_cursor.execute("SELECT * FROM assunto ORDER BY id_disciplina")
        matters = old_db_cursor.fetchall()

        sql = "INSERT INTO matters (id, name, position, discipline_id) VALUES (%s, %s, %s, %s)"

        j = 1
        for i, matter in zip(range(1, len(matters) + 1), matters):
            var = (matter[0], matter[2], j, matter[1])
            try:
                new_db_cursor.execute(sql, var)
                j += 1
                if matters[i - 1][1] != matters[i][1]:
                    j = 1
            except:
                continue
        new_db_conn.commit()
    else:
        result = "nothing changed"
    return result
