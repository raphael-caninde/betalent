def submatters(new_db_cursor, new_db_conn, old_db_cursor):
    new_db_cursor.execute("SELECT * FROM sub_matters")
    submatters = new_db_cursor.fetchall()

    if not submatters:
        result = "imported"

        old_db_cursor.execute("SELECT * FROM sub_assunto ORDER BY id_assunto")
        submatters = old_db_cursor.fetchall()

        sql = "INSERT INTO sub_matters (id, name, position, matter_id) VALUES (%s, %s, %s, %s)"

        j = 1
        for i, submatter in zip(range(1, len(submatters) + 1), submatters):
            var = (submatter[0], submatter[2], j, submatter[1])
            try:
                new_db_cursor.execute(sql, var)
                j += 1
                if submatters[i - 1][1] != submatters[i][1]:
                    j = 1
            except:
                continue

        new_db_conn.commit()
    else:
        result = "nothing changed"
    return result
