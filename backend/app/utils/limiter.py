from slowapi import Limiter


def get_x_api_key(request):
    return request.headers.get("x-api-key")

def no_api_key(request):
    return get_x_api_key(request) is None

limiter = Limiter(key_func=get_x_api_key, headers_enabled=True)
