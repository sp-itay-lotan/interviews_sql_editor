import pandas as pd
from sqlalchemy import create_engine


def _build_postgres_db_connection_string(
    username: str, password: str, db_host: str,
    db_port: int, db_name: str,
) -> str:
    return f'postgresql+psycopg2://{username}:{password}@{db_host}:{db_port}/{db_name}'


if __name__ == '__main__':
    db_engine = create_engine(_build_postgres_db_connection_string(
        username='user1',
        password='pass1',
        db_host='localhost',
        db_port=6543,
        db_name='interview_db',
    ))

    csv_df = pd.read_csv('./titanic_train_dataset.csv')
    csv_df.rename(columns={
        col: col.strip().lower()
        for col in csv_df.columns
    }, inplace=True)

    csv_df.to_sql(
        'titanic_dataset',
        con=db_engine,
        if_exists='replace',
    )
