from sqlalchemy import select
from sqlalchemy.orm import Session

from . import models, schemas


def get_products(session: Session) -> list[models.Product]:
    stmt = select(models.Product).order_by(models.Product.id)
    return list(session.scalars(stmt))


def get_product(session: Session, product_id: int) -> models.Product | None:
    return session.get(models.Product, product_id)


def create_product(session: Session, product: schemas.ProductCreate) -> models.Product:
    db_product = models.Product(**product.model_dump())
    session.add(db_product)
    session.commit()
    session.refresh(db_product)
    return db_product


def update_product(
    session: Session, product_id: int, product_data: schemas.ProductUpdate
) -> models.Product | None:
    db_product = get_product(session, product_id)
    if not db_product:
        return None

    for field, value in product_data.model_dump(exclude_unset=True).items():
        setattr(db_product, field, value)

    session.commit()
    session.refresh(db_product)
    return db_product


def delete_product(session: Session, product_id: int) -> bool:
    db_product = get_product(session, product_id)
    if not db_product:
        return False

    session.delete(db_product)
    session.commit()
    return True
