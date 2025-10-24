import puppeteer from 'puppeteer';

/**
 * Automatically register a user for multiple events
 * @param {Array} events - Array of event objects with registration URLs
 * @param {Object} userData - User information for registration
 * @returns {Promise<Array>} Results of registration attempts
 */
export async function registerForEvents(events, userData) {
  const browser = await puppeteer.launch({
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  const results = [];

  try {
    for (const event of events) {
      const result = await registerForSingleEvent(browser, event, userData);
      results.push(result);
    }
  } finally {
    await browser.close();
  }

  return results;
}

/**
 * Register for a single event
 * @param {Browser} browser - Puppeteer browser instance
 * @param {Object} event - Event object with registration URL
 * @param {Object} userData - User information
 * @returns {Promise<Object>} Registration result
 */
async function registerForSingleEvent(browser, event, userData) {
  const page = await browser.newPage();

  try {
    console.log(`Registering for: ${event.title}`);

    await page.goto(event.registrationUrl, {
      waitUntil: 'networkidle2',
      timeout: 15000
    });

    // Wait for forms to load
    await page.waitForTimeout(2000);

    // Try to fill out the registration form
    const filled = await fillRegistrationForm(page, userData);

    if (!filled) {
      return {
        eventTitle: event.title,
        success: false,
        message: 'Could not find or fill registration form',
        url: event.registrationUrl
      };
    }

    // Take a screenshot before submission for debugging
    const screenshotPath = `/tmp/registration_${Date.now()}.png`;
    await page.screenshot({ path: screenshotPath });

    // Note: We don't actually submit the form by default for safety
    // Users can enable auto-submit in production
    const autoSubmit = process.env.AUTO_SUBMIT_FORMS === 'true';

    if (autoSubmit) {
      // Look for submit button
      const submitButton = await page.$('button[type="submit"], input[type="submit"], button:contains("Register"), button:contains("Submit")');

      if (submitButton) {
        await submitButton.click();
        await page.waitForTimeout(3000);

        return {
          eventTitle: event.title,
          success: true,
          message: 'Form submitted successfully',
          url: event.registrationUrl,
          screenshot: screenshotPath
        };
      }
    }

    return {
      eventTitle: event.title,
      success: true,
      message: 'Form filled (not submitted - set AUTO_SUBMIT_FORMS=true to enable)',
      url: event.registrationUrl,
      screenshot: screenshotPath
    };

  } catch (error) {
    return {
      eventTitle: event.title,
      success: false,
      message: `Error: ${error.message}`,
      url: event.registrationUrl
    };
  } finally {
    await page.close();
  }
}

/**
 * Fill out a registration form with user data
 * @param {Page} page - Puppeteer page
 * @param {Object} userData - User information
 * @returns {Promise<boolean>} True if form was filled
 */
async function fillRegistrationForm(page, userData) {
  let fieldsFilled = 0;

  try {
    // Map common field names to user data
    const fieldMappings = {
      // Name fields
      name: userData.fullName,
      fullname: userData.fullName,
      'full-name': userData.fullName,
      'full_name': userData.fullName,
      firstname: userData.firstName,
      'first-name': userData.firstName,
      'first_name': userData.firstName,
      lastname: userData.lastName,
      'last-name': userData.lastName,
      'last_name': userData.lastName,

      // Email fields
      email: userData.email,
      'email-address': userData.email,
      'email_address': userData.email,
      mail: userData.email,

      // Phone fields
      phone: userData.phone,
      telephone: userData.phone,
      mobile: userData.phone,
      'phone-number': userData.phone,
      'phone_number': userData.phone,

      // Company fields
      company: userData.company,
      organization: userData.company,
      employer: userData.company,

      // Title fields
      title: userData.jobTitle,
      'job-title': userData.jobTitle,
      'job_title': userData.jobTitle,
      position: userData.jobTitle
    };

    // Try to fill each field
    for (const [fieldName, value] of Object.entries(fieldMappings)) {
      if (!value) continue;

      // Try different selectors
      const selectors = [
        `input[name="${fieldName}"]`,
        `input[id="${fieldName}"]`,
        `input[name*="${fieldName}"]`,
        `input[placeholder*="${fieldName}"]`,
        `textarea[name="${fieldName}"]`,
        `textarea[id="${fieldName}"]`,
      ];

      for (const selector of selectors) {
        try {
          const element = await page.$(selector);
          if (element) {
            await element.click();
            await element.type(value, { delay: 50 });
            fieldsFilled++;
            console.log(`Filled field: ${fieldName}`);
            break;
          }
        } catch (error) {
          // Continue to next selector
        }
      }
    }

    // Also try to fill by input type
    const emailInputs = await page.$$('input[type="email"]');
    for (const input of emailInputs) {
      const value = await input.evaluate(el => el.value);
      if (!value && userData.email) {
        await input.click();
        await input.type(userData.email, { delay: 50 });
        fieldsFilled++;
      }
    }

    const telInputs = await page.$$('input[type="tel"]');
    for (const input of telInputs) {
      const value = await input.evaluate(el => el.value);
      if (!value && userData.phone) {
        await input.click();
        await input.type(userData.phone, { delay: 50 });
        fieldsFilled++;
      }
    }

    console.log(`Total fields filled: ${fieldsFilled}`);
    return fieldsFilled > 0;

  } catch (error) {
    console.error('Error filling form:', error);
    return false;
  }
}

/**
 * Analyze a registration page and return required fields
 * @param {string} url - Registration page URL
 * @returns {Promise<Object>} Page analysis with form fields
 */
export async function analyzeRegistrationPage(url) {
  const browser = await puppeteer.launch({
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  try {
    const page = await browser.newPage();
    await page.goto(url, { waitUntil: 'networkidle2', timeout: 15000 });

    // Extract form information
    const formInfo = await page.evaluate(() => {
      const forms = document.querySelectorAll('form');
      const fields = [];

      forms.forEach((form, formIndex) => {
        const inputs = form.querySelectorAll('input, select, textarea');

        inputs.forEach((input, inputIndex) => {
          if (input.type === 'hidden' || input.type === 'submit') return;

          const label = document.querySelector(`label[for="${input.id}"]`)?.textContent ||
                       input.closest('label')?.textContent ||
                       input.placeholder ||
                       input.getAttribute('aria-label') ||
                       input.name;

          fields.push({
            formIndex,
            type: input.type || input.tagName.toLowerCase(),
            name: input.name || input.id || `field_${inputIndex}`,
            id: input.id,
            label: label?.trim(),
            required: input.required || input.getAttribute('aria-required') === 'true',
            placeholder: input.placeholder
          });
        });
      });

      return {
        formCount: forms.length,
        fields: fields
      };
    });

    return {
      success: true,
      url: url,
      ...formInfo
    };

  } catch (error) {
    return {
      success: false,
      url: url,
      error: error.message
    };
  } finally {
    await browser.close();
  }
}
