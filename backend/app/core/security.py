

def hash_password(password: str) :
    return password


def verify_password(password: str, hash: str):
    return (password == hash, None)