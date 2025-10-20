from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session

from . import crud, models, schemas
from .database import Base, engine, get_session


app = FastAPI(title="Product Management API")


app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("startup")
def on_startup() -> None:
    Base.metadata.create_all(bind=engine)


@app.get("/health")
def health_check():
    return {"status": "ok"}


@app.get("/products", response_model=list[schemas.Product])
def list_products(session: Session = Depends(get_session)):
    return crud.get_products(session)


@app.get("/products/{product_id}", response_model=schemas.Product)
def read_product(product_id: int, session: Session = Depends(get_session)):
    product = crud.get_product(session, product_id)
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
    return product


@app.post("/products", response_model=schemas.Product, status_code=201)
def create_product(product: schemas.ProductCreate, session: Session = Depends(get_session)):
    return crud.create_product(session, product)


@app.put("/products/{product_id}", response_model=schemas.Product)
def update_product(
    product_id: int, product_update: schemas.ProductUpdate, session: Session = Depends(get_session)
):
    product = crud.update_product(session, product_id, product_update)
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
    return product


@app.delete("/products/{product_id}", status_code=204)
def delete_product(product_id: int, session: Session = Depends(get_session)):
    success = crud.delete_product(session, product_id)
    if not success:
        raise HTTPException(status_code=404, detail="Product not found")
