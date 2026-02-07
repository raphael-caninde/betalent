def classes(new_db_cursor, new_db_conn, old_db_cursor):
    new_db_cursor.execute("SELECT * FROM classes")
    classes = new_db_cursor.fetchall()

    if not classes:
        result = "imported"

        old_db_cursor.execute("SELECT * FROM turma")
        classes = old_db_cursor.fetchall()

        sql = "INSERT INTO classes (id, name, pdf, question, general, period, show_expiration, expiration_message, collaborative, is_paid) VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s)"

        j = 1
        period_array = ["SEMIANNUAL", "MONTHLY", "SEMIANNUAL", "ANNUAL", "WEEKLY"]
        for _class in classes:
            period = period_array[_class[5]]
            if "Gratuito" in _class[1]:
                paid = 0
            else:
                paid = 1
            var = (
                _class[0],
                _class[1],
                _class[2],
                _class[3],
                _class[4],
                period,
                _class[6],
                _class[7],
                _class[8],
                paid,
            )
            new_db_cursor.execute(sql, var)
        new_db_conn.commit()
    else:
        result = "nothing changed"
    return result
