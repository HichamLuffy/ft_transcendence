from typing import Any, Generic, TypeVar

from pydantic import BaseModel

T = TypeVar("T")

class APIResponse(BaseModel, Generic[T]):
    success: bool = True
    message: str
    data: T | None = None
    errors: Any | None = None

