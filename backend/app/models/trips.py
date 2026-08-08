from sqlmodel import SQLmodel, Field, session, Relationship, select

class trips(SQLModel, table=True):
    name: str = Field(default=None, max_length=50)
    destination_place_id: str
    