from functions.question_disciplines_matters import use_discipline_or_matter


def question_tags(new_db_cursor, new_db_conn, old_db_cursor):
    new_db_cursor.execute("SELECT * FROM question_sub_matters")
    question_sub_matters = new_db_cursor.fetchall()

    if not question_sub_matters:
        result = "imported"

        old_db_cursor.execute(
            "SELECT DISTINCT(pergunta.id), pergunta_assunto.position, pergunta_disciplina.position, \
        pergunta_disciplina.id_disciplina, pergunta_assunto.id_assunto, pergunta_subassunto.id_subssunto \
        FROM pergunta \
        LEFT JOIN pergunta_disciplina ON pergunta_disciplina.id_pergunta = pergunta.id \
        LEFT JOIN pergunta_assunto ON pergunta_assunto.id_pergunta = pergunta.id \
        LEFT JOIN pergunta_subassunto ON pergunta_subassunto.id_pergunta = pergunta.id \
        GROUP BY pergunta.id \
        ORDER BY -pergunta_disciplina.id_disciplina DESC, -pergunta_assunto.id_assunto DESC, -pergunta_subassunto.id_subssunto DESC, \
        -pergunta_disciplina.position DESC , -(pergunta_assunto.position+284) DESC \
        "
        )

        questions = old_db_cursor.fetchall()

        sql_sub_matter_question = "INSERT INTO question_sub_matters (id, question_id, sub_matter_id, position) \
        VALUES (%s, %s, %s, %s)"

        new_db_cursor.execute("SELECT * FROM question_sub_matters")
        new_db_sub_matter = new_db_cursor.fetchall()

        y = 1
        last_vals_questi_subm = 0

        if not new_db_sub_matter:
            for question, x in zip(questions, range(1, len(questions) + 1)):
                if question[5] is not None:
                    new_db_cursor.execute(
                        "SELECT * FROM sub_matters WHERE id = {}".format(question[5])
                    )
                    check_sub_matter = new_db_cursor.fetchall()

                if question[5] is None or not check_sub_matter:
                    questionid, submatterid = use_discipline_or_matter(
                        question, new_db_cursor, new_db_conn
                    )

                    if last_vals_questi_subm:
                        y += 1
                        if last_vals_questi_subm[2] != submatterid:
                            y = 1

                    vals_questi_subm = (x, questionid, submatterid, y)
                else:
                    if last_vals_questi_subm:
                        y += 1
                        if last_vals_questi_subm[2] != question[5]:
                            y = 1

                    vals_questi_subm = (x, question[0], question[5], y)

                last_vals_questi_subm = vals_questi_subm

                new_db_cursor.execute(sql_sub_matter_question, vals_questi_subm)

            new_db_conn.commit()
    else:
        result = "nothing changed"
    return result
