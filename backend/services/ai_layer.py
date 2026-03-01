import os
import json
import google.generativeai as genai

# Setup Gemini API key
GEMINI_API_KEY = "AIzaSyDP_uh7oU3P0kak2TwQa6jdz55L7rAUUpk"

if GEMINI_API_KEY:
    genai.configure(api_key=GEMINI_API_KEY)
    
def match_businesses_with_problem(businesses, user_problem):
    """
    Uses Gemini LLM to rank businesses contextually based on the user's problem.
    """
    if not user_problem or not businesses:
        return businesses

    try:
        model = genai.GenerativeModel('gemini-2.5-flash')
        
        prompt = f"""
        A user has fronted the following problem they are experiencing: "{user_problem}"
        
        Here is a JSON list of local businesses available to help:
        {json.dumps(businesses, indent=2)}
        
        Analyze the problem and the list of businesses. 
        Select up to 5 businesses that are the BEST fit to solve the user's problem. 
        Return ONLY a JSON array containing the exact IDs of the recommended businesses in order of relevance (best first).
        Return nothing else, no markdown formatting, just the raw JSON array. For example: ["b1", "b4"].
        """
        
        response = model.generate_content(prompt)
        text_resp = response.text.replace('```json', '').replace('```', '').strip()
        
        try:
            recommended_ids = json.loads(text_resp)
            if isinstance(recommended_ids, list):
                # Filter original list based on returned IDs, maintaining order
                matched = []
                for b_id in recommended_ids:
                    # Find business
                    match = next((b for b in businesses if b.get('id') == b_id), None)
                    if match:
                        matched.append(match)
                
                if matched:
                    return matched
        except Exception as json_err:
            print(f"Failed to parse Gemini JSON: {json_err}, Raw: {text_resp}")
            
    except Exception as e:
        print(f"Error calling Gemini for matching: {e}")
        
    # Fallback to local scoring if LLM fails
    return _mock_matching(businesses, user_problem)


def chat_with_bot(message, user_context=None):
    """
    Uses Gemini LLM to act as a conversational support guide and extract actionable search terms.
    """
    try:
        genai.configure(api_key=GEMINI_API_KEY)
        model = genai.GenerativeModel('gemini-2.5-flash')
        
        system_instruction = """
        You are a helpful support guide for a local Small Business Finder app. 
        Your job is to help the user narrow down what kind of small business service they need based on their answers.
        Keep conversational responses highly concise, friendly, and practical (max 2-3 sentences).
        
        IMPORTANT: Your output MUST be a valid JSON object with EXACTLY two keys:
        1. "reply": Your conversational response to the user.
        2. "suggested_search": A concise 2-4 word string describing the core problem they are having (e.g., "burst water pipe", "car engine light"). If you don't know yet, leave it empty "".
        
        Example Output:
        {
          "reply": "Oh no, a leak sounds bad! You definitely need a plumber.",
          "suggested_search": "plumbing leak repair"
        }
        """
        
        full_prompt = f"System Instruction: {system_instruction}\n\nUser Message: {message}\n\nReturn ONLY raw JSON, no markdown blocks."
        response = model.generate_content(full_prompt)
        text_resp = response.text.replace('```json', '').replace('```', '').strip()
        
        try:
            parsed = json.loads(text_resp)
            return parsed
        except Exception as json_err:
            print(f"Failed to parse chat JSON: {json_err}, Raw: {text_resp}")
            return {"reply": text_resp, "suggested_search": ""}
            
    except Exception as e:
        print(f"Error calling Gemini for chat: {e}")
        return {"reply": "I'm having a little trouble connecting to my brain right now. Can you try again in a moment?", "suggested_search": ""}

def _mock_matching(businesses, user_problem):
    problem_words = set([w.lower().strip(",.?!") for w in user_problem.split()])
    
    scored_businesses = []
    for b in businesses:
        score = 0
        b_tags = set([t.lower() for t in b.get("tags", [])])
        b_desc_words = set([w.lower().strip(",.?!") for w in b.get("description", "").split()])
        b_name_words = set([w.lower().strip(",.?!") for w in b.get("name", "").split()])
        
        # Simple scoring logic
        match_tags = problem_words.intersection(b_tags)
        match_desc = problem_words.intersection(b_desc_words)
        match_name = problem_words.intersection(b_name_words)
        
        score += len(match_tags) * 3
        score += len(match_desc) * 1
        score += len(match_name) * 2
        
        scored_businesses.append({"business": b, "score": score})
        
    # Sort by descending score
    scored_businesses.sort(key=lambda x: x["score"], reverse=True)
    best_matches = [b["business"] for b in scored_businesses if b["score"] > 0]
    
    if not best_matches:
        return businesses[:5] # Fallback
        
    return best_matches[:5]
