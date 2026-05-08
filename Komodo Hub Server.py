#Imports.
from http.server import BaseHTTPRequestHandler, HTTPServer
import os

#Setup for messaging service for testing.
username_to_username = " William and Achala"
message_database = "messages" + username_to_username +".csv"

ip_address = input("Server IP address: ")
port = 8000

#Starts database between 2 users if not already done.
if not os.path.exists(message_database):
    with open(message_database, "w") as f:
        f.write("Start of message history between" + username_to_username + "\n")


class RequestHandler(BaseHTTPRequestHandler):
    def do_POST(self):
        #Sets format.
        content_length = int(self.headers["Content-Length"])
        message_data = self.rfile.read(content_length).decode("utf-8")
        
        #Writes to file.
        with open(message_database, "a", newline="") as file:
            file.write(message_data + "\n")

        #Saves file.
        self.send_response(200)
        self.end_headers()

    def do_GET(self):
        #Sends http headers.
        self.send_response(200)
        self.send_header("Content-type", "text/plain")
        self.end_headers()
        
        #Sends message log.
        with open(message_database, "r") as file:
            self.wfile.write(file.read().encode("utf-8"))

#sets up server and runs it.
HTTPServer((ip_address, port), RequestHandler).serve_forever()