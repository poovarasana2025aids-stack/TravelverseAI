from flask import Flask, request, jsonify
from flask_cors import CORS
import pandas as pd
import numpy as np
from prophet import Prophet
import warnings
warnings.filterwarnings('ignore')

app = Flask(__name__)
CORS(app)

# Sample historical data — replace with DB/CSV source
RAW_DATA = [
    {'destination': 'Goa', 'ds': '2019-01-01', 'y': 850000},
    {'destination': 'Goa', 'ds': '2019-12-01', 'y': 1200000},
    {'destination': 'Goa', 'ds': '2020-01-01', 'y': 400000},
    {'destination': 'Goa', 'ds': '2021-12-01', 'y': 900000},
    {'destination': 'Goa', 'ds': '2022-12-01', 'y': 1100000},
    {'destination': 'Goa', 'ds': '2023-12-01', 'y': 1400000},
    {'destination': 'Paris', 'ds': '2019-06-01', 'y': 3200000},
    {'destination': 'Paris', 'ds': '2020-06-01', 'y': 800000},
    {'destination': 'Paris', 'ds': '2022-06-01', 'y': 2800000},
    {'destination': 'Paris', 'ds': '2023-06-01', 'y': 3500000},
    {'destination': 'Tokyo', 'ds': '2019-04-01', 'y': 2900000},
    {'destination': 'Tokyo', 'ds': '2023-04-01', 'y': 3100000},
    {'destination': 'Dubai', 'ds': '2022-02-01', 'y': 3000000},
    {'destination': 'Dubai', 'ds': '2023-02-01', 'y': 3600000},
    {'destination': 'New York', 'ds': '2019-07-01', 'y': 4200000},
    {'destination': 'New York', 'ds': '2020-07-01', 'y': 1200000},
    {'destination': 'New York', 'ds': '2022-07-01', 'y': 3800000},
    {'destination': 'New York', 'ds': '2023-07-01', 'y': 4800000},
]

df_all = pd.DataFrame(RAW_DATA)
df_all['ds'] = pd.to_datetime(df_all['ds'])


def get_forecast(destination: str, periods: int = 12):
    df = df_all[df_all['destination'].str.lower() == destination.lower()][['ds', 'y']]
    if len(df) < 2:
        # fallback: use all data
        df = df_all.groupby('ds')['y'].sum().reset_index()

    model = Prophet(yearly_seasonality=True, weekly_seasonality=False, daily_seasonality=False)
    model.fit(df)
    future = model.make_future_dataframe(periods=periods, freq='MS')
    forecast = model.predict(future)
    return forecast[['ds', 'yhat', 'yhat_lower', 'yhat_upper']].tail(periods)


@app.route('/predict')
def predict():
    destination = request.args.get('destination', 'Global')
    periods = int(request.args.get('periods', 12))
    try:
        forecast = get_forecast(destination, periods)
        result = forecast.to_dict(orient='records')
        for r in result:
            r['ds'] = r['ds'].strftime('%Y-%m-%d')
            r['yhat'] = max(0, round(r['yhat']))
            r['yhat_lower'] = max(0, round(r['yhat_lower']))
            r['yhat_upper'] = max(0, round(r['yhat_upper']))
        return jsonify({'destination': destination, 'forecast': result})
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@app.route('/seasonal')
def seasonal():
    destination = request.args.get('destination', '')
    df = df_all if not destination else df_all[df_all['destination'].str.lower() == destination.lower()]
    df = df.copy()
    df['month'] = df['ds'].dt.month
    monthly = df.groupby('month')['y'].mean().reset_index()
    months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']
    result = [{'month': months[int(r['month'])-1], 'avg_tourists': round(r['y'])} for _, r in monthly.iterrows()]
    return jsonify(result)


@app.route('/health')
def health():
    return jsonify({'status': 'ok'})


if __name__ == '__main__':
    app.run(port=8000, debug=False)
