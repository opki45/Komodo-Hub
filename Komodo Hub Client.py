#Imports.
import random, smtplib, requests, pygame, sys
from email.message import EmailMessage

#Recieving messages
def get_messages():
    response = requests.get(server_url)
    return(response.text)

#Sending message
def send_message(message, user_email):
    formatted_data = f"{user_email}: {message}"
    response = requests.post(server_url, data=formatted_data)
    return response.status_code

#IP address for messaging
ip_address = "10.217.138.32"
server_url = f"http://{ip_address}:8000"

#Email detail for email to be sent.
komodo_email = "komodohub5005cmd@gmail.com"
komodo_password = "wmru jbzo qfcq bcio"

#Initalate Pygame.
pygame.init()
display_window = pygame.display.set_mode((1920, 1080))
pygame.display.set_caption("Komodo Hub")
font = pygame.font.SysFont("Arial", 28)
framerate = pygame.time.Clock() 

#Variables for use inside GUI.
user_email = ""
users_verification_Code = ""
verification_code = str(random.randint(100000, 999999))
users_message = ""

#Sets the sizes and placement for the boxes on screen.
input_box = pygame.Rect(650, 500, 600, 50)
button_box = pygame.Rect(800, 600, 300, 50)
chat_input_box = pygame.Rect(100, 1000, 1720, 50)

screen = "email" 

#Application.
while True:
    #Pygame events.
    for event in pygame.event.get():
        #Makes X in corner work.
        if event.type == pygame.QUIT:
            pygame.quit()
            sys.exit()
        #Handles mouse clicks
        if event.type == pygame.MOUSEBUTTONDOWN:
            if button_box.collidepoint(event.pos):
            
                #Email screen.
                if screen == "email":
                    #Formats email.
                    email = EmailMessage()
                    email["From"] = komodo_email
                    email["To"] = user_email
                    email["Subject"] = "Komodo Hub Verification Code"
                    email.set_content(f"Hello, your verification code is {verification_code}")

                    #Sends email.
                    with smtplib.SMTP("smtp.gmail.com", 587) as email_server:
                        email_server.starttls()
                        email_server.login(komodo_email, komodo_password)
                        email_server.send_message(email)
                    
                    #When email is sends user to the screen where they verify their code and login.
                    screen = "login"

                #When code is verified sends user to the messaging part.
                elif screen == "login":
                    if users_verification_Code == verification_code:
                        screen = "message"

        #Handles typing.
        if event.type == pygame.KEYDOWN:
            #Works back spaces
            if event.key == pygame.K_BACKSPACE:
                if screen == "email": user_email = user_email[:-1]
                elif screen == "login": users_verification_Code = users_verification_Code[:-1]
                elif screen == "message": users_message = users_message[:-1]
            
            #Sends message when someone presses enter.
            elif event.key == pygame.K_RETURN and screen == "message":
                send_message(users_message, user_email)
                #Clears message bar.
                users_message = ""
            
            #Works for key presses.
            else:
                if screen == "email": user_email += event.unicode
                elif screen == "login": users_verification_Code += event.unicode
                elif screen == "message": users_message += event.unicode

    #Sets background to white.
    display_window.fill((255, 255, 255))

    #Take in email.
    if screen == "email":
        #Display email box and take input.
        pygame.draw.rect(display_window, (0, 0, 0), input_box)
        display_window.blit(font.render(f"Email: {user_email}", True, (255, 255, 255)), (input_box.x + 10, input_box.y + 10))
        
        #Display button and make it functionable.
        pygame.draw.rect(display_window, (0, 0, 0), button_box)
        display_window.blit(font.render("Verify", True, (255, 255, 255)), (button_box.x + 120, button_box.y + 10))

    #Verify email
    elif screen == "login":
        #Display verification code box and take input.
        pygame.draw.rect(display_window, (0, 0, 0), input_box)
        display_window.blit(font.render(f"Code: {users_verification_Code}", True, (255, 255, 255)), (input_box.x + 10, input_box.y + 10))
        
        #Display button and make it functionable.
        pygame.draw.rect(display_window, (0, 0, 0), button_box)
        display_window.blit(font.render("Continue", True, (255, 255, 255)), (button_box.x + 100, button_box.y + 10))

    #Messaging screen.
    elif screen == "message":
        #Get messages from server.
        messages = get_messages()
        #Display messages properly.
        y_offset = 30
        #Show last 25 messages on screen
        for line in messages.split("\n")[-25:]:
            #Display messages.
            render_messages = font.render(line, True, (0,0,0))
            display_window.blit(render_messages, (100, y_offset))
            y_offset += 30
        
        #Where the user inputs messages.
        pygame.draw.rect(display_window, (255, 255, 255), chat_input_box)
        display_window.blit(font.render(f"Message: {users_message}", True, (0,0,0)), (chat_input_box.x + 10, chat_input_box.y + 10))

    #Updates the screen.
    pygame.display.flip()
    framerate.tick(30)