
from app.dependencies import engine
from sqlmodel import Session
from app.models.user import User, UserProfile, UserSettings
from app.core.security import hash_password
from app.models.friendship import Friendship
from app.services.friends import get_relation_between
from app.services.chat.conversation import create_pair_conversation
from app.services.chat.conversation import create_message


messages: list[str] = [
    'Hope you get some rest.',
    'The response format looks correct.',
    'Text me when you arrive.',
    "I'm available after lunch.",
    'Sounds like a good idea.',
    'Any updates on this?',
    "Keep going, you're doing well.",
    "I'm still working on the frontend.",
    "We're almost there.",
    "It's so hot outside.",
    'Hope you get some rest.',
    'You made me laugh.',
    "Let's go with that plan.",
    'We should deploy this carefully.',
    'Could you share the error message?',
    'I totally agree with you.',
    "Let's discuss the architecture.",
    "I'll fix it in a moment.",
    'See you soon!',
    "I'll get back to you soon.",
    'That show is surprisingly good.',
    "I'm feeling pretty tired.",
    'That works for me.',
    'Did everyone get the invitation?',
    'We can change it if needed.',
    "I'm fine with either option.",
    "Let's wait for the review.",
    'Every little step counts.',
    'Good morning!',
    'Make sure you have a backup.',
    "I'll keep you posted.",
    'Can you recommend a movie?',
    'I have a question about the API.',
    "I'm excited to see the result.",
    "I hadn't considered that.",
    'Can we talk later?',
    'Did you get my last message?',
    'That show is surprisingly good.',
    'I accidentally committed the wrong file.',
    'Good luck with everything.',
    'I need a new playlist.',
    'One thing at a time.',
    'Good things take time.',
    'One thing at a time.',
    'Can you recommend a movie?',
    "I hadn't considered that.",
    'Any updates on this?',
    'Have a great weekend!',
    'Did you eat yet?',
    'I need a short break.',
    'The page loads much faster now.',
    'Everything looks fine to me.',
    "I'll call you when I'm free.",
    'Did you eat yet?',
    "Don't forget about the deadline.",
    "I'll send you the details later.",
    'See you soon!',
    "I'll make a note of that.",
    'This song is stuck in my head.',
    "I'm feeling pretty tired.",
    "I'll check and let you know.",
    'What kind of music do you like?',
    "I can't reproduce the issue.",
    'That solution is much cleaner.',
    'I need a little more time.',
    "I'm feeling pretty tired.",
    "We're making good progress.",
    'I need a new playlist.',
    "Don't worry about it.",
    'That show is surprisingly good.',
    "I'll share the document with you.",
    "I'll create a separate branch.",
    'I missed your call earlier.',
    'We should test this first.',
    'I learned a lot from this.',
    'Everything looks fine to me.',
    'I hope everything goes smoothly.',
    'Did you eat yet?',
    'I found a bug in the code.',
    "Let's go with that plan.",
    "Hey, how's your day going?",
    'I need a short break.',
    "Let me know when you're ready.",
    'Did you restart the application?',
    'That worked perfectly!',
    'Could you share the error message?',
    'Something seems a little off.',
    'I need a short break.',
    'Make sure you have a backup.',
    'Really? Tell me more.',
    'I like the simpler layout.',
    'Everything looks fine to me.',
    'Maybe we should try another way.',
    'That worked perfectly!',
    'I see what you mean now.',
    "I'm glad to hear that.",
    'Where are you right now?',
    'This song is stuck in my head.',
    'Can we refactor this later?',
    'You can do this!',
    'The merge went smoothly.',
    'I see what you mean now.',
    'The meeting was useful.',
    "It still doesn't work for me.",
    'What if we simplify this part?',
    "Let's meet at the usual place.",
    'Sometimes simple is better.',
    'That show is surprisingly good.',
    'Have a great weekend!',
    "Let's avoid making it too complicated.",
    'This is coming together nicely.',
    "I'll investigate it further.",
    'Thanks for waiting.',
    'I should get some sleep soon.',
    'Today has been pretty busy.',
    'Can you recommend a movie?',
    'I need a new playlist.',
    "I'm still working on the frontend.",
    'The build finished successfully.',
    'Coffee sounds good right now.',
    'We should test this first.',
    'Thanks for your help!',
    "What's the plan for today?",
    'I need a short break.',
    "Don't forget about the deadline.",
    'That alternative might be better.',
    "I'll fix it in a moment.",
    'I appreciate that.',
    'What if we simplify this part?',
    "I'll write a few more tests.",
    'I need a new playlist.',
    'The new design looks nice.',
    'You made me laugh.',
    "I'm getting something to eat.",
    'The update is ready to go.',
    "Let's discuss the architecture.",
    "It's all good.",
    "It's been a long day.",
    "I'm feeling pretty tired.",
    'Coffee sounds good right now.',
    "I'll share the document with you.",
    'This should be easy to maintain.',
    'Whatever is easiest for you.',
    'We should deploy this carefully.',
    "I'm glad to hear that.",
    'What if we simplify this part?',
    "I'll call you when I'm free.",
    'No worries, it happens.',
    'Can you help me with something?',
    'This song is stuck in my head.',
    "I'll send you the details later.",
    'See you soon!',
    "It's been a long day.",
    'No problem at all.',
    'The build finished successfully.',
    'Can we talk later?',
    "Hey, how's your day going?",
    'Can you review my work?',
    'No worries, it happens.',
    "That's worth trying.",
    'This song is stuck in my head.',
    'Where are you right now?',
    "I'll make a note of that.",
    "We're making good progress.",
    "I'll take care of it.",
    "It still doesn't work for me.",
    'I need a little more time.',
    'I see what you mean now.',
    'That explains what happened.',
    "I'm glad to hear that.",
    'The new design looks nice.',
    "Let's avoid making it too complicated.",
    "I'm not sure about that.",
    'Did you restart the application?',
    "I can't reproduce the issue.",
    'You made me laugh.',
    "Let's celebrate when it's done.",
    'I have a question about the API.',
    'I need a new playlist.',
    'The merge went smoothly.',
    'I found a bug in the code.',
    "I'll write a few more tests.",
    "I hadn't considered that.",
    "I'll check the logs.",
    'That makes sense to me.',
    "I'll make a note of that.",
    'Today has been pretty busy.',
    "Let's go with that plan.",
    'Can you send me the link?',
    'Could we change the spacing a bit?',
    'The build finished successfully.',
    "Let's avoid making it too complicated.",
    'I love this kind of weather.',
    'Did everyone get the invitation?',
    'Sorry, I was busy earlier.',
    'Can you send me the link?',
    'I totally agree with you.',
    "I hadn't considered that.",
    'Maybe we should try another way.',
    'The build finished successfully.',
]



from app.models.chat.message import MessageCreate

def make_friends(session:Session, u_1:User, u_2:User):
    r = get_relation_between(session, u_1.id, u_2.id)
    if not r:
        r = Friendship(requester=u_1, addresse=u_2)
    else:
        r.status = 'accepted'
        conv = create_pair_conversation(target_id=u_2.id, session=session, user_id=u_1.id, )
        r.conversation_id = conv.id
    session.add(r)
    session.commit()

    return r.conversation_id

import random

def init_chat(session:Session, c_id: str, u1:User, u2:User):
    num = random.randint(0, 50)
    s: User
    if num == 0:
        return
    if num % 2:
        s = u1
    else:
        s = u2

    create_message(
                MessageCreate(conversation_id=c_id, content=messages[random.randint(0,199)]),
                session=session,
                user=s
            )
    init_chat(session, c_id, u1, u2)
    
    

def start():
    
    with Session(engine) as session:
        users: list[User] = []

        i = 0;
        while i < 20:
            user = User(
                email=f'user_{i}@gmail.com',
                password_hash=hash_password('123456'),
                profile=UserProfile(
                    full_name=f'user_{i}',
                    bio=".",
                    image_url=f'user_{i}.png',
                    travel_style=["Photography"],
                ),
                settings=UserSettings()
            )

            session.add(user)
            session.commit()
            session.refresh(user)
            users.append(user)
            i += 1

        for u in users:
            if u.id == users[0].id:
                continue
            make_friends(session, users[0], u)
            conv = make_friends(session, u, users[0])
            init_chat(session,conv, users[0], u)
                




if __name__ == "__main__":
    start()

