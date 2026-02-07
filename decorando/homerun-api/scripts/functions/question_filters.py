def question_filters(new_db_cursor, new_db_conn, old_db_cursor):
    new_db_cursor.execute("SELECT * FROM question_filters")
    question_filters = new_db_cursor.fetchall()

    if not question_filters:
        result = "imported"

        sql_filter_question = "INSERT INTO question_filters (question_id, filter_id) \
        VALUES (%s, %s)"

        ################## YEAR ##################

        old_db_cursor.execute(
            "SELECT pergunta_ano.id_pergunta, ano.nome \
    FROM pergunta_ano \
    LEFT JOIN ano ON pergunta_ano.id_ano = ano.id \
    WHERE pergunta_ano.id_pergunta IN (SELECT id FROM pergunta)\
    "
        )

        anos = old_db_cursor.fetchall()

        for ano, x in zip(anos, range(1, len(anos) + 1)):
            sql = "SELECT filters.id FROM filters WHERE type_id = %s AND name LIKE %s"

            data = (1, ano[1])

            new_db_cursor.execute(sql, data)

            year = new_db_cursor.fetchall()

            if len(year) > 0:
                year_question = (ano[0], year[0][0])
                new_db_cursor.execute(sql_filter_question, year_question)

        ################## POSITION ##################

        old_db_cursor.execute(
            "SELECT pergunta_cargo.id_pergunta, cargo.nome \
    FROM pergunta_cargo \
    LEFT JOIN cargo ON pergunta_cargo.id_cargo = cargo.id \
    WHERE pergunta_cargo.id_pergunta IN (SELECT id FROM pergunta)\
    "
        )

        cargos = old_db_cursor.fetchall()

        for cargo, x in zip(cargos, range(1, len(cargos) + 1)):
            sql = "SELECT filters.id FROM filters WHERE type_id = %s AND name LIKE %s"

            data = (2, cargo[1])

            new_db_cursor.execute(sql, data)

            position = new_db_cursor.fetchall()

            if len(position) > 0:
                position_question = (cargo[0], position[0][0])
                new_db_cursor.execute(sql_filter_question, position_question)

        ################## JURY ##################

        old_db_cursor.execute(
            "SELECT pergunta_banca.id_pergunta, banca.nome \
    FROM pergunta_banca \
    LEFT JOIN banca ON pergunta_banca.id_banca = banca.id \
    WHERE pergunta_banca.id_pergunta IN (SELECT id FROM pergunta)\
    "
        )

        bancas = old_db_cursor.fetchall()

        for banca, x in zip(bancas, range(1, len(bancas) + 1)):
            sql = "SELECT filters.id FROM filters WHERE type_id = %s AND name LIKE %s"

            data = (3, banca[1])

            new_db_cursor.execute(sql, data)

            jury = new_db_cursor.fetchall()

            if len(jury) > 0:
                jury_question = (banca[0], jury[0][0])
                new_db_cursor.execute(sql_filter_question, jury_question)

        ################## INSTITUTION ##################

        old_db_cursor.execute(
            "SELECT pergunta_instituicao.id_pergunta, instituicao.nome \
    FROM pergunta_instituicao \
    LEFT JOIN instituicao ON pergunta_instituicao.id_instituicao = instituicao.id \
    WHERE pergunta_instituicao.id_pergunta IN (SELECT id FROM pergunta)\
    "
        )

        instituicoes = old_db_cursor.fetchall()

        for instituicao, x in zip(instituicoes, range(1, len(instituicoes) + 1)):
            sql = "SELECT filters.id FROM filters WHERE type_id = %s AND name LIKE %s"

            data = (4, instituicao[1])

            new_db_cursor.execute(sql, data)

            institution = new_db_cursor.fetchall()

            if len(institution) > 0:
                institution_question = (instituicao[0], institution[0][0])
                new_db_cursor.execute(sql_filter_question, institution_question)

        new_db_conn.commit()
    else:
        result = "nothing changed"
    return result
