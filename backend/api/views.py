import requests
from django.conf import settings
from rest_framework.views import APIView
from rest_framework.response import Response

class ChatAPIView(APIView):
    def post(self, request):
        user_message = request.data.get("message", None)

        if not user_message:
            return Response({"error": "Message field is required"}, status=400)

        try:
            groq_url = "https://api.groq.com/openai/v1/chat/completions"

            payload = {
                "model": "llama-3.1-8b-instant",
                "messages": [
                    {"role": "system", "content": "You are a helpful assistant."},
                    {"role": "user", "content": user_message}
                ],
                "temperature": 0.7
            }

            headers = {
                "Authorization": f"Bearer {settings.GROQ_API_KEY}",
                "Content-Type": "application/json"
            }

            resp = requests.post(groq_url, json=payload, headers=headers)
            resp.raise_for_status()

            response_data = resp.json()

            # Safely extract AI reply
            reply = (
                response_data.get("choices", [{}])[0].get("message", {}).get("content")
            )

            if not reply:
                return Response({"error": "Groq returned no content"}, status=500)

            return Response({"reply": reply}, status=200)

        except requests.exceptions.HTTPError as err:
            return Response({
                "error": "Groq API failed",
                "details": str(err),
                "response": resp.text if 'resp' in locals() else "no response"
            }, status=502)

        except Exception as e:
            return Response({"error": "Server error", "details": str(e)}, status=500)
