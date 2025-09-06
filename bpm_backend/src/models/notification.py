from datetime import datetime
from typing import Optional
from pydantic import BaseModel

class Notification(BaseModel):
    id: Optional[str] = None
    user_id: str
    message: str
    read: bool = False
    created_at: datetime = datetime.now()
    processo_id: Optional[str] = None
    tipo: str # 'processo_atribuido', 'status_atualizado', 'comentario'


