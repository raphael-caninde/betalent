def content_files(new_db_cursor, new_db_conn, old_db_cursor):
    new_db_cursor.execute("SELECT * FROM content_files")
    content_files = new_db_cursor.fetchall()

    if not content_files:
        result = "imported"

        old_db_cursor.execute(
            "SELECT * FROM biblioteca_conteudo WHERE id_conteudo IN (select id from conteudo where id_modulo in (select id from modulo)) AND id_pdf IN (select id from biblioteca_arquivo)"
        )
        content_files = old_db_cursor.fetchall()

        sql = "INSERT INTO content_files (id, content_id, file_id) VALUES (%s, %s, %s)"

        for content_file in content_files:
            old_db_cursor.execute(
                "SELECT id, id_biblioteca FROM biblioteca_arquivo WHERE id = %(content_file)s",
                {"content_file": content_file[2]},
            )
            library_id = old_db_cursor.fetchall()

            if library_id:
                var = (
                    content_file[0],
                    content_file[1],
                    content_file[2],
                )
                new_db_cursor.execute(sql, var)

        new_db_conn.commit()
    else:
        result = "nothing changed"
    return result
