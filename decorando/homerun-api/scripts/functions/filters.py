def filters(new_db_cursor, new_db_conn, old_db_cursor):
    new_db_cursor.execute("SELECT * FROM filters")
    filters = new_db_cursor.fetchall()

    if not filters:
        result = "imported"

        old_db_cursor.execute("SELECT * FROM ano")
        years = old_db_cursor.fetchall()

        old_db_cursor.execute("SELECT * FROM cargo")
        positions = old_db_cursor.fetchall()

        old_db_cursor.execute("SELECT * FROM banca")
        juries = old_db_cursor.fetchall()

        old_db_cursor.execute("SELECT * FROM instituicao")
        institutions = old_db_cursor.fetchall()

        sql = "INSERT INTO filters (id, name, type_id) VALUES (%s, %s, %s)"
        i = 1

        for filter_data in years:
            var = (i, filter_data[1], 1)
            new_db_cursor.execute(sql, var)
            i += 1
        new_db_conn.commit()

        for filter_data in positions:
            var = (i, filter_data[1], 2)
            new_db_cursor.execute(sql, var)
            i += 1
        new_db_conn.commit()

        for filter_data in juries:
            var = (i, filter_data[1], 3)
            new_db_cursor.execute(sql, var)
            i += 1
        new_db_conn.commit()

        for filter_data in institutions:
            var = (i, filter_data[1], 4)
            new_db_cursor.execute(sql, var)
            i += 1
        new_db_conn.commit()
    else:
        result = "nothing changed"
    return result
