def library_files(new_db_cursor, new_db_conn, old_db_cursor):
    new_db_cursor.execute("SELECT * FROM library_files")
    library_files = new_db_cursor.fetchall()

    if not library_files:
        result = "imported"

        old_db_cursor.execute(
            "SELECT * FROM biblioteca_arquivo WHERE id_biblioteca IN (select id from biblioteca)"
        )
        library_files = old_db_cursor.fetchall()

        sql = "INSERT INTO library_files (id, library_id, name, file) VALUES (%s, %s, %s, %s)"

        for library_file in library_files:
            var = (
                library_file[0],
                library_file[3],
                library_file[1],
                library_file[2],
            )
            new_db_cursor.execute(sql, var)
        new_db_conn.commit()
    else:
        result = "nothing changed"
    return result
