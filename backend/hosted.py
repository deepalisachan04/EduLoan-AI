"""Serve the static Next.js build alongside the Flask API."""
from flask import Flask
from werkzeug.middleware.dispatcher import DispatcherMiddleware
from app import app as api

ui = Flask(__name__, static_folder="public", static_url_path="")


@ui.get("/")
def index():
    return ui.send_static_file("index.html")


application = DispatcherMiddleware(ui, {"/api": api})
