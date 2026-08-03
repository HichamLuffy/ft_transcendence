class TripMember(Base):
    __tablename__ = "trips"
    members = relationship(
        "TripMember",
        back_populates="trip"
    )