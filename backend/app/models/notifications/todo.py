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