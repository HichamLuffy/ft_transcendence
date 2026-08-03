class Trip(Base):
    __tablename__ = "trips"
    members = Relationship(
        "TripMember",
        back_populates="trip"

    )