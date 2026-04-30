import \* as yup from 'yup';

// yup schema
export const schema = yup.object().shape({
fullName: yup.string().required('Full name is required'),
age: yup
.number()
.typeError('Age must be a number')
.positive('Age must be positive')
.integer('Age must be an integer')
.required('Age is required'),
country: yup.string().required('Select a country'),
acceptTerms: yup.boolean().oneOf([true], 'You must accept the terms'),
email: yup.string().email('Invalid email').required('Email is required'),
});

import React from 'react';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { schema } from './schema'; // assume you created this

export default function MyForm() {
const {
register,
handleSubmit,
setValue,
formState: { errors },
} = useForm({
resolver: yupResolver(schema),
});

// Example: Autofill email (simulate async fetch)
const handleAutofill = () => {
setValue('email', 'user@example.com');
};

const onSubmit = (data) => {
console.log(data);
};

return (
<form onSubmit={handleSubmit(onSubmit)}>
<div>
<label>Full Name</label>
<input {...register('fullName')} />
<p>{errors.fullName?.message}</p>
</div>

      <div>
        <label>Age</label>
        <input type="number" {...register('age')} />
        <p>{errors.age?.message}</p>
      </div>

      <div>
        <label>Country</label>
        <select {...register('country')}>
          <option value="">Select...</option>
          <option value="usa">USA</option>
          <option value="canada">Canada</option>
        </select>
        <p>{errors.country?.message}</p>
      </div>

      <div>
        <label>Email (Auto-fill example)</label>
        <input type="email" {...register('email')} />
        <button type="button" onClick={handleAutofill}>
          Autofill Email
        </button>
        <p>{errors.email?.message}</p>
      </div>

      <div>
        <label>
          <input type="checkbox" {...register('acceptTerms')} />
          I accept the terms
        </label>
        <p>{errors.acceptTerms?.message}</p>
      </div>

      <button type="submit">Submit</button>
    </form>

);
}

import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import \* as yup from 'yup';

// ✅ Validation schema
const schema = yup.object().shape({
fullName: yup.string().required('Full name is required'),
age: yup
.number()
.typeError('Age must be a number')
.positive('Age must be positive')
.integer('Age must be an integer')
.required('Age is required'),
country: yup.string().required('Select a country'),
acceptTerms: yup.boolean().oneOf([true], 'You must accept the terms'),
email: yup.string().email('Invalid email').required('Email is required'),
autoFillAge: yup.boolean(),
});

export default function MyForm() {
const {
register,
handleSubmit,
setValue,
watch,
formState: { errors },
} = useForm({
resolver: yupResolver(schema),
defaultValues: {
age: '',
autoFillAge: false,
},
});

const autoFillChecked = watch('autoFillAge');

// ✅ Effect to set age to 1 when checkbox is checked
useEffect(() => {
if (autoFillChecked) {
setValue('age', 1);
}
}, [autoFillChecked, setValue]);

const onSubmit = (data) => {
console.log('Form Data:', data);
};

return (
<form onSubmit={handleSubmit(onSubmit)}>
<div>
<label>Full Name</label>
<input {...register('fullName')} />
<p>{errors.fullName?.message}</p>
</div>

      <div>
        <label>Auto-fill age with 1</label>
        <input type="checkbox" {...register('autoFillAge')} />
      </div>

      <div>
        <label>Age</label>
        <input type="number" {...register('age')} />
        <p>{errors.age?.message}</p>
      </div>

      <div>
        <label>Country</label>
        <select {...register('country')}>
          <option value="">Select...</option>
          <option value="usa">USA</option>
          <option value="canada">Canada</option>
        </select>
        <p>{errors.country?.message}</p>
      </div>

      <div>
        <label>Email</label>
        <input type="email" {...register('email')} />
        <p>{errors.email?.message}</p>
      </div>

      <div>
        <label>
          <input type="checkbox" {...register('acceptTerms')} />
          I accept the terms
        </label>
        <p>{errors.acceptTerms?.message}</p>
      </div>

      <button type="submit">Submit</button>
    </form>

);
}
