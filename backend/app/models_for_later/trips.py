
from sqlmodel import Relationship, SQLModel


class Trip(SQLModel, Table=True):
    __tablename__ = "trips" # type: ignore
    members = Relationship(
        "TripMember",
        back_populates="trip"
    )
