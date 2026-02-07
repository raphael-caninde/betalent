def use_discipline_or_matter(question, new_db_cursor, new_db_conn):
    sql_create_discipline = "INSERT INTO disciplines (name, position) \
    VALUES (%s, %s)"

    sql_create_matters = "INSERT INTO matters (name, position, discipline_id) \
    VALUES (%s, %s, %s)"

    sql_create_sub_matters = "INSERT INTO sub_matters (name, position, matter_id) \
    VALUES (%s, %s, %s)"

    check_matter = []
    check_discipline = []

    if question[4] is not None:
        new_db_cursor.execute("SELECT * FROM matters WHERE id = {}".format(question[4]))
        check_matter = new_db_cursor.fetchall()
    elif question[3] is not None:
        new_db_cursor.execute(
            "SELECT * FROM disciplines WHERE id = {}".format(question[3])
        )
        check_discipline = new_db_cursor.fetchall()

    if check_matter:
        new_db_cursor.execute(
            'SELECT * FROM sub_matters WHERE name = "Assunto - {}"'.format(
                check_matter[0][1].replace('"', "")
            )
        )
        check_sub_matter = new_db_cursor.fetchall()
        if not check_sub_matter:
            new_db_cursor.execute(
                "SELECT id, MAX(position) FROM sub_matters GROUP BY id"
            )
            sub_matter_last_position = new_db_cursor.fetchall()

            vals_sub_matters = (
                "Assunto - {}".format(check_matter[0][1].replace('"', "")),
                sub_matter_last_position[-1][1] + 1,
                question[4],
            )
            new_db_cursor.execute(sql_create_sub_matters, vals_sub_matters)

            new_db_conn.commit()

            sub_matter_id = new_db_cursor.lastrowid
        else:
            sub_matter_id = check_sub_matter[0][0]

    elif check_discipline:
        new_db_cursor.execute(
            'SELECT * FROM matters WHERE name = "Disciplina - {}"'.format(
                check_discipline[0][1]
            )
        )
        check_matter_subj = new_db_cursor.fetchall()

        if not check_matter_subj:
            new_db_cursor.execute("SELECT id, MAX(position) FROM matters GROUP BY id")
            matter_last_position = new_db_cursor.fetchall()

            new_db_cursor.execute(
                "SELECT id, MAX(position) FROM sub_matters GROUP BY id"
            )
            sub_matter_last_position = new_db_cursor.fetchall()

            vals_matters = (
                "Disciplina - {}".format(check_discipline[0][1]),
                matter_last_position[-1][1] + 1,
                question[3],
            )
            new_db_cursor.execute(sql_create_matters, vals_matters)

            new_db_conn.commit()

            vals_sub_matters = (
                "Assunto - {}".format(check_discipline[0][1]),
                sub_matter_last_position[-1][1] + 1,
                new_db_cursor.lastrowid,
            )
            new_db_cursor.execute(sql_create_sub_matters, vals_sub_matters)

            new_db_conn.commit()

            sub_matter_id = new_db_cursor.lastrowid

        else:
            new_db_cursor.execute(
                'SELECT * FROM sub_matters WHERE name = "Assunto - {}"'.format(
                    check_discipline[0][1]
                )
            )
            check_sub_matter = new_db_cursor.fetchall()

            sub_matter_id = check_sub_matter[0][0]

    else:
        new_db_cursor.execute('SELECT * FROM disciplines WHERE name = "Outro"')
        check_other = new_db_cursor.fetchall()
        if not check_other:
            new_db_cursor.execute(
                "SELECT id, MAX(position) FROM disciplines GROUP BY id"
            )
            discipline_last_position = new_db_cursor.fetchall()

            new_db_cursor.execute("SELECT id, MAX(position) FROM matters GROUP BY id")
            matter_last_position = new_db_cursor.fetchall()

            new_db_cursor.execute(
                "SELECT id, MAX(position) FROM sub_matters GROUP BY id"
            )
            sub_matter_last_position = new_db_cursor.fetchall()

            vals_discipline = ("Outro", discipline_last_position[-1][1] + 1)
            new_db_cursor.execute(sql_create_discipline, vals_discipline)

            new_db_conn.commit()

            vals_matters = (
                "Outro",
                matter_last_position[-1][1] + 1,
                new_db_cursor.lastrowid,
            )
            new_db_cursor.execute(sql_create_matters, vals_matters)

            new_db_conn.commit()

            vals_sub_matters = (
                "Outro",
                sub_matter_last_position[-1][1] + 1,
                new_db_cursor.lastrowid,
            )
            new_db_cursor.execute(sql_create_sub_matters, vals_sub_matters)

            new_db_conn.commit()

            sub_matter_id = new_db_cursor.lastrowid

        else:
            new_db_cursor.execute('SELECT * FROM sub_matters WHERE name = "Outro"')
            check_sub_matter = new_db_cursor.fetchall()

            sub_matter_id = check_sub_matter[0][0]

    return question[0], sub_matter_id
