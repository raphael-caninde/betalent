import os
import json
from dotenv import load_dotenv

def carregar_variaveis_env():
    """Carrega as variáveis do arquivo .env e outras variáveis do ambiente"""
    load_dotenv()
    
    # Criando um dicionário com as variáveis
    variaveis = {
        "USUARIO_1": os.getenv('USUARIO_1'),
        "SENHA_USUARIO_1": os.getenv('SENHA_USUARIO_1'),
        "USUARIO_2": os.getenv('USUARIO_2'),
        "SENHA_USUARIO_2": os.getenv('SENHA_USUARIO_2'),
        "PROCESSOR_ARCHITECTURE": os.getenv('PROCESSOR_ARCHITECTURE'),
        "OS": os.getenv('OS'),
        "NOME": os.getenv('NOME')
    }
    
    # Convertendo para JSON para evitar problemas com formatação
    print(json.dumps(variaveis))

if __name__ == "__main__":
    carregar_variaveis_env()

    

# # Para ver todas as variáveis do .env
# import os
# from dotenv import load_dotenv
# def carregar_variaveis_env():
#     """Carrega todas variáveis do arquivo .env"""
#     load_dotenv()  # Carrega do arquivo .env no mesmo diretório
#     return {key: os.getenv(key) for key in os.environ}

# if __name__ == "__main__":
#     variaveis = carregar_variaveis_env()
#     print("Variáveis carregadas:")
#     for chave, valor in variaveis.items():
#         print(f"{chave}: {valor}")