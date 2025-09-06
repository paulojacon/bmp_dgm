from flask import Blueprint, request, jsonify, g
from src.models.notification import Notification
from src.middleware.auth import login_required
from src.database.db_utils import get_db
from bson.objectid import ObjectId

notification_bp = Blueprint("notification_bp", __name__)

@notification_bp.route("/notifications", methods=["GET"])
@login_required
def get_notifications():
    db = get_db()
    user_id = g.user["id"]
    
    notifications = list(db.notifications.find({"user_id": user_id}).sort("created_at", -1))
    for n in notifications:
        n["_id"] = str(n["_id"])
        n["user_id"] = str(n["user_id"])
        if n.get("processo_id"):
            n["processo_id"] = str(n["processo_id"])
    
    return jsonify({"success": True, "notifications": notifications})

@notification_bp.route("/notifications/<id>/read", methods=["PUT"])
@login_required
def mark_notification_as_read(id):
    db = get_db()
    user_id = g.user["id"]
    
    result = db.notifications.update_one(
        {"_id": ObjectId(id), "user_id": user_id},
        {"$set": {"read": True}}
    )
    
    if result.modified_count == 1:
        return jsonify({"success": True, "message": "Notificação marcada como lida."})
    return jsonify({"success": False, "error": "Notificação não encontrada ou não pertence ao usuário."}), 404

@notification_bp.route("/notifications/unread_count", methods=["GET"])
@login_required
def get_unread_notifications_count():
    db = get_db()
    user_id = g.user["id"]
    
    count = db.notifications.count_documents({"user_id": user_id, "read": False})
    
    return jsonify({"success": True, "count": count})



