"""
Web scraper for retrieving bulletin information from a Google Site.

This script uses Selenium WebDriver to authenticate with Google and scrape
content from a specific Google Sites page, preserving text formatting.
"""

from selenium import webdriver
from selenium.webdriver.chrome.service import Service
from selenium.webdriver.common.keys import Keys
from bs4 import BeautifulSoup
import time

def setup_webdriver():
    """Configure and initialize the Chrome WebDriver.

    Returns:
        webdriver.Chrome: Configured Chrome WebDriver instance
    """
    service = Service('/usr/bin/chromedriver')
    options = webdriver.ChromeOptions()
    options.add_argument("--headless")
    driver = webdriver.Chrome(service=service, options=options)
    driver.implicitly_wait(10)
    return driver

def google_login(driver, email, password):
    """Perform Google account authentication.

    Args:
        driver (webdriver.Chrome): Chrome WebDriver instance
        email (str): Google account email
        password (str): Google account password
    """
    driver.get('https://accounts.google.com/Login')
    
    email_field = driver.find_element('name', 'identifier')
    email_field.send_keys(email)
    email_field.send_keys(Keys.RETURN)
    time.sleep(0.5)
    
    password_field = driver.find_element('name', 'Passwd')
    password_field.send_keys(password)
    password_field.send_keys(Keys.RETURN)
    time.sleep(0.5)

def extract_formatted_text(soup):
    """Extract and format text content from BeautifulSoup object.

    Args:
        soup (BeautifulSoup): Parsed HTML content

    Returns:
        str: Formatted text content
    """
    # Remove script and style elements
    for tag in soup(['script', 'style']):
        tag.decompose()
    
    # Extract paragraph content with formatting
    text = ''
    for tag in soup.find_all('p'):
        p_text = ''
        for el in tag.contents:
            if el.name == 'b':
                p_text += f'<b>{el.get_text(strip=True)}</b> '
            else:
                p_text += str(el)
        text += p_text.strip() + '\n\n'
    
    return text

def process_bold_tags(text):
    """Process and standardize bold text formatting.

    Args:
        text (str): Input text with HTML formatting

    Returns:
        str: Text with standardized bold formatting
    """
    soup = BeautifulSoup(text, 'html.parser')
    
    # Add bold tags around bold-styled text
    for tag in soup.find_all('span', {'style': 'font-weight:bold'}):
        tag.insert_before('<b>')
        tag.insert_after('</b>')
    
    # Extract and append headers
    for tag in soup.find_all(['h1', 'h2', 'h3', 'h4', 'h5', 'h6']):
        text += '\n\n' + tag.get_text(strip=True).upper() + '\n'
    
    return text

def main():
    """Main execution function."""
    # Initialize webdriver
    driver = setup_webdriver()
    print("Webdriver connected and running. Starting Google Login...")

    # Perform login
    google_login(driver, 'REDACTED@rhsstudents.co.uk', 'REDACTED')
    print("Logged in. Fetching Bulletin...")

    # Navigate to target page
    driver.get('https://sites.google.com/a/richardhale.co.uk/rhs-sixth-form-new-bulletin/home')
    time.sleep(1)

    # Process page content
    soup = BeautifulSoup(driver.page_source, 'html.parser')
    text = extract_formatted_text(soup)
    text = process_bold_tags(text)

    # Clean up
    driver.quit()

    # Output results
    print(text)

if __name__ == '__main__':
    main()
