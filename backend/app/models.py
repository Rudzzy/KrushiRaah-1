# ORM models.
# Add new tables here (or in separate files) — just inherit from Base.
# Example future table:
#
#   class RecommendationHistory(Base):
#       __tablename__ = "recommendation_history"
#       id = Column(Integer, primary_key=True, index=True)
#       user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
#       ...

from sqlalchemy import Column, Integer, String

from app.database import Base


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    email = Column(String, unique=True, nullable=False, index=True)
    salt = Column(String, nullable=False)
    password_hash = Column(String, nullable=False)

    def __repr__(self) -> str:
        return f"<User(id={self.id}, email={self.email!r})>"
