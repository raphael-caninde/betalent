def questions(new_db_cursor, new_db_conn, old_db_cursor):
    new_db_cursor.execute("SELECT * FROM questions")
    questions = new_db_cursor.fetchall()

    if not questions:
        result = "imported"

        old_db_cursor.execute(
            "SELECT DISTINCT(pergunta.id), pergunta.nome, pergunta.enunciado, pergunta.verd_falso, pergunta.comentario, \
      pergunta_assunto.position, pergunta_disciplina.position, \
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

        sql_question = "INSERT INTO questions (id, title, description, explanation, is_true, is_accepted, is_from_client, reason_refused) \
      VALUES (%s, %s, %s, %s, %s, 1, 0, null)"

        for question, x in zip(questions, range(1, len(questions) + 1)):
            vals_questi = (
                question[0],
                question[1],
                question[2],
                question[4],
                question[3],
            )
            new_db_cursor.execute(sql_question, vals_questi)

        new_db_conn.commit()
    else:
        result = "nothing changed"
    return result
