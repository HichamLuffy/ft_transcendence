from typing import Any, Generic, TypeVar

from sqlmodel import SQLModel

T = TypeVar("T")

class APIResponse(SQLModel, Generic[T]):
    success: bool = True
    message: str
    data: T | None = None
    errors: Any | None = None

