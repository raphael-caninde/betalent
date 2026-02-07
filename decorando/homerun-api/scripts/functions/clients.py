import uuid
from argon2 import PasswordHasher
import re

ph = PasswordHasher()


def clients(new_db_cursor, new_db_conn, old_db_cursor):
    new_db_cursor.execute("SELECT * FROM clients")
    clients = new_db_cursor.fetchall()

    if len(clients) < 100:
        result = "imported"

        old_db_cursor.execute(
            "SELECT id, nome, email, cpf_cnpj, telefone, whatsapp, imagem FROM cliente GROUP BY email"
        )
        clients = old_db_cursor.fetchall()

        sql = "INSERT INTO clients (id, name, email, password, cpf_cnpj, phone, whatsapp, image_url, migrated) VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s) ON DUPLICATE KEY UPDATE migrated = 0;"

        for client in clients:
            client_uuid = str(uuid.uuid4())
            email = client[2] if client[2] != "" else None
            phone = client[4] if client[4] != "" else None
            whatsapp = client[5] if client[5] != "" else None
            cpfcnpj = re.sub(r"[^\d]", "", client[3])
            if (
                email
                and (len(cpfcnpj) == 11 or len(cpfcnpj) == 14)
                and len(set(cpfcnpj)) > 1
            ):
                password = str(ph.hash(cpfcnpj))
                var = (
                    client_uuid,
                    client[1],
                    email,
                    password,
                    cpfcnpj,
                    phone,
                    whatsapp,
                    client[6],
                    0,
                )
                new_db_cursor.execute(sql, var)
        new_db_conn.commit()
    else:
        result = "nothing changed"
    return result
