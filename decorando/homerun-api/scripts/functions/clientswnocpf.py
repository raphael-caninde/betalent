import uuid
from argon2 import PasswordHasher
import re

ph = PasswordHasher()


def clientswnocpf(new_db_cursor, new_db_conn, old_db_cursor):
    new_db_cursor.execute("SELECT email FROM clients")
    clients = new_db_cursor.fetchall()

    result = "nothing changed"

    old_db_cursor.execute(
        "SELECT id, nome, email, cpf_cnpj, telefone, whatsapp, imagem FROM cliente WHERE email NOT IN (%s) GROUP BY email"
        % (",".join(["%s"] * len(clients))),
        [client[0] for client in clients],
    )
    old_clients = old_db_cursor.fetchall()

    sql = "INSERT INTO clients (id, name, email, password, cpf_cnpj, phone, whatsapp, image_url, migrated) VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s) ON DUPLICATE KEY UPDATE migrated = 0;"

    for client in old_clients:
        client_uuid = str(uuid.uuid4())
        email = client[2] if client[2] != "" else None
        phone = client[4] if client[4] != "" else None
        whatsapp = client[5] if client[5] != "" else None
        password = str(ph.hash(client_uuid))
        if email:
            result = "imported"
            var = (
                client_uuid,
                client[1],
                email,
                password,
                None,
                phone,
                whatsapp,
                client[6],
                0,
            )
            new_db_cursor.execute(sql, var)
    new_db_conn.commit()

    return result
