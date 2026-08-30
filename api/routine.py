"""
/api/routine

프론트에서 fetch('/api/routine', {method: 'POST'})로 호출하는 Vercel
Serverless Function (Python). Google Gemini API를 호출해서
운동 루틴을 JSON 형태로 생성해 돌려준다.

필요한 환경 변수 (Vercel 프로젝트 설정 > Environment Variables):
  GEMINI_API_KEY = AIza...
"""

import json
import os

from dotenv import load_dotenv
from flask import Flask, jsonify, request
import google.genai as genai

load_dotenv()

app = Flask(__name__)


@app.route('/api/routine', methods=['POST'])
def create_routine():
    data = request.get_json(silent=True) or {}

    goal = (data.get('goal') or '').strip()
    duration = (data.get('duration') or '').strip()
    place = (data.get('place') or '').strip()
    part = (data.get('part') or '전신').strip()

    if not goal or not duration or not place:
        return jsonify({
            "error": "missing_fields",
            "message": "운동 목적과 시간을 선택해주세요"
        }), 400

    api_key = os.environ.get('GEMINI_API_KEY')
    if not api_key:
        return jsonify({
            "error": "server_config",
            "message": "서버 설정 오류입니다. 잠시 후 다시 시도해주세요"
        }), 500

    prompt = f"""당신은 헬스 트레이너입니다. 아래 조건에 맞는 오늘의 운동 루틴을 한국어로 추천하세요.

- 목적: {goal}
- 가능 시간: {duration}
- 장소: {place}
- 부위: {part}

다른 설명 없이 아래 JSON 형식으로만 응답하세요.
{{
  "summary": "루틴에 대한 한 줄 요약",
  "exercises": [
    {{"name": "운동명", "sets": "4세트 x 12회", "tip": "짧은 팁 한 줄"}}
  ]
}}
운동은 4~6개 포함하고, 장소와 시간에 맞는 현실적인 구성으로 만드세요."""

    try:
        client = genai.Client(api_key=api_key)
        response = client.models.generate_content(
            model="gemini-3.6-flash",
            contents=prompt
        )
        result = response
    except Exception as e:
        error_msg = str(e).lower()
        if "rate_limit" in error_msg or "429" in error_msg:
            return jsonify({
                "error": "rate_limited",
                "message": "지금 요청이 몰려 있어요. 잠시 후 다시 시도해주세요"
            }), 429
        elif "timeout" in error_msg or "deadline" in error_msg:
            return jsonify({
                "error": "timeout",
                "message": "응답이 지연되고 있습니다. 잠시 후 다시 시도해주세요"
            }), 504
        else:
            return jsonify({
                "error": "api_error",
                "message": "AI 응답 중 오류가 발생했습니다. 잠시 후 다시 시도해주세요"
            }), 502
    except Exception:
        return jsonify({
            "error": "server_error",
            "message": "잠시 후 다시 시도해주세요"
        }), 500

    text = (getattr(result, 'text', '') or '').strip()
    if text.startswith("```"):
        text = text.strip("`")
        if text.lower().startswith("json"):
            text = text[4:]
        text = text.strip()

    try:
        routine = json.loads(text)
    except json.JSONDecodeError:
        return jsonify({
            "error": "parse_error",
            "message": "루틴 생성에 실패했습니다. 다시 시도해주세요"
        }), 502

    return jsonify(routine), 200


application = app
