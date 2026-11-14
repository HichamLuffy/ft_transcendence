from dataclasses import field


class NotificationType:
    FRIEND = "FRIEND"
    TRIP = "TRIP"
    TRIP_INVITATIONS = "TRIP_INVITATIONS"
    TRIP_JOIN_REQUEST = "TRIP_JOIN_REQUEST"
    TRIP_JOINED = "TRIP_JOINED"
    TRIP_LEFT = "TRIP_LEFT"
    TRIP_MEMBER_JOINED = "TRIP_MEMBER_JOINED"
    TRIP_MEMBER_LEFT = "TRIP_MEMBER_LEFT"
    CITY_RATE = "CITY_RATE"
    SYSTEM = "SYSTEM"
Type
 
Description

FRIEND

Someone sends you a friend request or accepts yours

LIKE

Someone likes your content

TRIP

General trip updates

TRIP_INVITATIONS

Someone invites you to a trip

TRIP_JOIN_REQUEST

Someone requests to join your trip

TRIP_JOINED

Your request to join a trip is accepted

TRIP_LEFT

You left a trip

TRIP_MEMBER_JOINED

Someone joins a trip you're participating in

TRIP_MEMBER_LEFT

Someone leaves a trip you're participating in

SYSTEM

Application-wide notifications


The field of update notification is not 


docker compose exec backend python -c "
from sqlmodel import Session
from app.database.db import engine

with Session(engine) as session:
    result = session.exec(
        __import__('sqlalchemy').text(
            \"SELECT enumlabel FROM pg_enum \"
            \"JOIN pg_type ON pg_enum.enumtypid = pg_type.oid \"
            \"WHERE pg_type.typname = 'notificationtype'\"
        )
    )
    print([row[0] for row in result])
"